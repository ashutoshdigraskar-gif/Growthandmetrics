<?php
// The private admin area: one shared login, and a list and editor for posts.
declare(strict_types=1);
require dirname(__DIR__) . '/app/lib.php';

const COOKIE = 'gm_admin';
const SESSION_DAYS = 30;
const MIN_PASSWORD = 10;

// ---- Helpers ----

function back_to(string $query = ''): never
{
    header('Location: /admin/' . $query, true, 303);
    exit;
}

function reply(array $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function text(string $name, int $max): string
{
    $value = is_string($_POST[$name] ?? null) ? $_POST[$name] : '';
    return mb_substr(trim(preg_replace('/\s+/u', ' ', mb_scrub($value))), 0, $max);
}

function secret(string $name): string
{
    return is_string($_POST[$name] ?? null) ? $_POST[$name] : '';
}

/** Browsers say where a form was sent from. Only this website may send one here. */
function same_site(): bool
{
    if (isset($_SERVER['HTTP_SEC_FETCH_SITE'])) return $_SERVER['HTTP_SEC_FETCH_SITE'] === 'same-origin';
    $origin = parse_url($_SERVER['HTTP_ORIGIN'] ?? '');
    return isset($origin['host']) && $origin['host'] . (isset($origin['port']) ? ":$origin[port]" : '') === $_SERVER['HTTP_HOST'];
}

// ---- Login ----

function set_cookie(string $value, int $expires): void
{
    $local = preg_match('~^(localhost|127\.0\.0\.1)(:\d+)?$~', $_SERVER['HTTP_HOST'] ?? '');
    setcookie(COOKIE, $value, ['expires' => $expires, 'path' => '/admin/', 'secure' => !$local, 'httponly' => true, 'samesite' => 'Lax']);
}

function sign_in(): void
{
    query('DELETE FROM gm_sessions WHERE expires_at < UTC_TIMESTAMP()');
    $token = bin2hex(random_bytes(32));
    query('INSERT INTO gm_sessions (token_hash, expires_at) VALUES (?, UTC_TIMESTAMP() + INTERVAL ' . SESSION_DAYS . ' DAY)', [hash('sha256', $token)]);
    set_cookie($token, time() + SESSION_DAYS * 86400);
}

function signed_in(): bool
{
    $token = $_COOKIE[COOKIE] ?? '';
    if (!is_string($token) || strlen($token) !== 64) return false;
    return (bool) query('SELECT 1 FROM gm_sessions WHERE token_hash = ? AND expires_at > UTC_TIMESTAMP()', [hash('sha256', $token)])->fetch();
}

/** Returns an error message, or null when the details are right. */
function check_login(string $username, string $password): ?string
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    query('DELETE FROM gm_failed_logins WHERE failed_at < UTC_TIMESTAMP() - INTERVAL 15 MINUTE');
    $failed = query('SELECT COUNT(*) AS everyone, COALESCE(SUM(ip = ?), 0) AS here FROM gm_failed_logins', [$ip])->fetch();
    if ($failed['here'] >= 8 || $failed['everyone'] >= 200) return 'Too many wrong attempts. Please wait 15 minutes, then try again.';

    // Counted before the check, so that many attempts at once cannot slip past the limit.
    query('INSERT INTO gm_failed_logins (ip, failed_at) VALUES (?, UTC_TIMESTAMP())', [$ip]);
    $attempt = db()->lastInsertId();
    $login = query('SELECT * FROM gm_login WHERE id = 1')->fetch();
    $known = $login && hash_equals(mb_strtolower($login['username']), mb_strtolower($username));
    // A wrong username takes as long as a wrong password, so neither can be guessed from the time.
    $right = password_verify($password, $login['password_hash'] ?? password_hash('-', PASSWORD_DEFAULT));
    if (!$known || !$right) return 'That login ID or password is not right.';
    query('DELETE FROM gm_failed_logins WHERE id = ?', [$attempt]);
    return null;
}

function save_login(string $username, string $password): void
{
    query('REPLACE INTO gm_login (id, username, password_hash) VALUES (1, ?, ?)', [$username, password_hash($password, PASSWORD_DEFAULT)]);
    query('DELETE FROM gm_sessions');
}

function password_problem(string $password, string $again): ?string
{
    if (mb_strlen($password) < MIN_PASSWORD) return 'Use a password of at least ' . MIN_PASSWORD . ' characters.';
    if (strlen($password) > 72) return 'Use a shorter password, up to 72 characters.';
    if ($password !== $again) return 'The two passwords are not the same.';
    return null;
}

// ---- First setup ----

/** The hosting account this website runs in, such as u123456789. Its databases start with the same name. */
function hosting_account(): ?string
{
    return preg_match('~^/home/(u\d+)/~', (string) realpath(WEB_ROOT) . '/', $m) ? $m[1] : null;
}

function set_up(): ?string
{
    $account = hosting_account();
    if (!$account) return 'This page can only be set up on your Hostinger website.';
    $config = ['name' => text('db_name', 64), 'user' => text('db_user', 64), 'password' => secret('db_password')];
    $username = text('username', 100);
    // Proves that the person setting this up owns this hosting account, not just any database on the server.
    foreach (['name' => 'database name', 'user' => 'database username'] as $key => $label) {
        if (!preg_match("~^{$account}_[A-Za-z0-9_]+$~", $config[$key])) return "The $label should start with {$account}_. Copy it from Databases in Hostinger.";
    }
    if ($username === '') return 'Choose a login ID.';
    if ($problem = password_problem(secret('password'), secret('password_again'))) return $problem;

    try {
        $db = connect($config);
    } catch (PDOException $error) {
        error_log($error->getMessage());
        sleep(1);
        return 'Hostinger did not accept those database details. Check the database name, username and password.';
    }
    if (!is_dir(MEDIA_DIR) && !@mkdir(MEDIA_DIR, 0700, true)) return 'The website could not create its private folder beside public_html. Please send this message to Claude.';
    file_put_contents(PRIVATE_DIR . '/.htaccess', "Require all denied\n");
    create_tables($db);

    // Saved only if nobody finished the setup in the meantime.
    $file = @fopen(CONFIG_FILE, 'x');
    if (!$file) return configured() ? 'The setup is already finished. Reload this page to log in.' : 'The website could not save its settings. Please send this message to Claude.';
    chmod(CONFIG_FILE, 0600);
    fwrite($file, "<?php\n// Database details for the admin area. Delete this file to choose a new login. Posts are kept.\nreturn " . var_export($config, true) . ";\n");
    fclose($file);
    if (function_exists('opcache_invalidate')) @opcache_invalidate(CONFIG_FILE, true);
    update_tables();
    save_login($username, secret('password'));
    sign_in();
    return null;
}

// ---- Posts ----

function make_slug(string $text): string
{
    if (function_exists('transliterator_transliterate')) $text = transliterator_transliterate('Any-Latin; Latin-ASCII', $text) ?: $text;
    $slug = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower(str_replace(["'", '’'], '', $text))), '-');
    if (strlen($slug) > 90) $slug = preg_replace('/-[^-]*$/', '', substr($slug, 0, 90));
    return $slug !== '' ? $slug : 'post-' . bin2hex(random_bytes(3));
}

function free_slug(string $type, string $slug, int $id): string
{
    $try = $slug;
    for ($n = 2; query('SELECT 1 FROM gm_posts WHERE type = ? AND slug = ? AND id <> ?', [$type, $try, $id])->fetch(); $n++) $try = "$slug-$n";
    return $try;
}

function save_post(): never
{
    $id = (int) ($_POST['id'] ?? 0);
    $old = $id ? query('SELECT * FROM gm_posts WHERE id = ?', [$id])->fetch() : null;
    if ($id && !$old) reply(['error' => 'This post no longer exists. Copy your text into a new post.'], 404);
    if ($old && (int) ($_POST['version'] ?? 0) !== (int) $old['version']) {
        reply(['error' => 'Someone else saved this post while you were editing. Press the button again to replace their version with yours, or reload the page to see theirs.', 'version' => (int) $old['version']], 409);
    }

    $type = secret('type');
    $status = secret('status');
    if (!isset(TYPES[$type]) || !in_array($status, ['draft', 'published'], true)) reply(['error' => 'Choose where to post this.'], 422);
    $title = text('title', 200);
    $body = clean_html(mb_scrub(secret('body')));
    if (strlen($body) > 4_000_000) reply(['error' => 'This post is too long to save.'], 422);
    if ($status === 'published' && $title === '') reply(['error' => 'Add a title before publishing.', 'field' => 'title'], 422);
    $cover = secret('cover');
    if ($status === 'published' && $type !== 'portfolio' && plain_text($body) === '') reply(['error' => 'Write something before publishing.', 'field' => 'body'], 422);
    if ($status === 'published' && $type === 'portfolio' && $body === '' && $cover === '') reply(['error' => 'Add a cover picture or some text before publishing.', 'field' => 'body'], 422);
    $link = text('project_link', 400);
    if ($link !== '' && !preg_match('~^https?://~i', $link)) $link = "https://$link";
    if ($link !== '' && !filter_var($link, FILTER_VALIDATE_URL)) reply(['error' => 'Check the project website address.', 'field' => 'project_link'], 422);
    if ($cover !== '' && !is_media($cover)) reply(['error' => 'Upload the cover picture again.'], 422);
    $day = secret('published_on');
    if (!preg_match('~^(\d{4})-(\d\d)-(\d\d)$~', $day, $d) || !checkdate((int) $d[2], (int) $d[3], (int) $d[1])) $day = $status === 'published' ? gmdate('Y-m-d') : null;

    $typed = text('slug', 160);
    $slug = free_slug($type, make_slug($typed !== '' ? $typed : ($title !== '' ? $title : 'draft')), $id);
    $values = [$type, $slug, $status, $title, text('summary', 400), $body, $cover, text('cover_alt', 300), text('author', 120), text('seo_title', 200), $day, text('meta_desc', 400), text('client', 160), text('services', 200), mb_substr($link, 0, 400)];

    if ($old) {
        $changed = query('UPDATE gm_posts SET type=?, slug=?, status=?, title=?, summary=?, body=?, cover=?, cover_alt=?, author=?, seo_title=?, published_on=?, meta_desc=?, client=?, services=?, project_link=?, updated_at=UTC_TIMESTAMP(), version=version+1 WHERE id=? AND version=?', [...$values, $id, $old['version']])->rowCount();
        if (!$changed) reply(['error' => 'Someone else saved this post at the same moment. Press the button again to save yours.', 'version' => (int) $old['version'] + 1], 409);
        // Old links to a published post keep working after its address changes.
        if ($old['status'] === 'published' && ($old['type'] !== $type || $old['slug'] !== $slug)) {
            query('REPLACE INTO gm_old_addresses (type, slug, post_id) VALUES (?, ?, ?)', [$old['type'], $old['slug'], $id]);
        }
        $version = (int) $old['version'] + 1;
    } else {
        query('INSERT INTO gm_posts (type, slug, status, title, summary, body, cover, cover_alt, author, seo_title, published_on, meta_desc, client, services, project_link, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,UTC_TIMESTAMP())', $values);
        $id = (int) db()->lastInsertId();
        $version = 1;
    }
    reply(['id' => $id, 'version' => $version, 'status' => $status, 'slug' => $slug, 'path' => "/$type/$slug/"]);
}

/** Stores a picture at a sensible size as WebP. This also removes hidden details such as the location. */
function save_image(): never
{
    $file = $_FILES['image'] ?? null;
    if (!$file || $file['error'] === UPLOAD_ERR_INI_SIZE || $file['error'] === UPLOAD_ERR_FORM_SIZE) reply(['error' => 'That picture is too large. Use one under ' . ini_get('upload_max_filesize') . 'B.'], 422);
    if ($file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) reply(['error' => 'The picture did not arrive. Please try again.'], 422);
    $path = $file['tmp_name'];
    $info = @getimagesize($path);
    $kinds = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_WEBP => 'webp', IMAGETYPE_GIF => 'gif'];
    if (!$info || !isset($kinds[$info[2]])) reply(['error' => 'Use a JPG, PNG, WebP or GIF picture. iPhone HEIC photos need to be saved as JPG first.'], 422);
    [$width, $height, $kind] = $info;
    if ($width * $height > 60_000_000) reply(['error' => 'That picture has too many pixels. Use one up to about 8000 pixels wide.'], 422);

    $name = substr(make_slug(pathinfo((string) $file['name'], PATHINFO_FILENAME)), 0, 60);
    $save = function (int $w, int $h, string $ext) use ($name): string {
        return trim($name, '-') . '-' . bin2hex(random_bytes(4)) . "-{$w}x{$h}.$ext";
    };
    $picture = null;
    // GIFs stay as they are, because they may be animated.
    if ($kind !== IMAGETYPE_GIF && function_exists('imagewebp')) {
        @ini_set('memory_limit', '512M');
        $picture = @imagecreatefromstring(file_get_contents($path)) ?: null;
    }
    if ($picture) {
        imagepalettetotruecolor($picture);
        $turn = $kind === IMAGETYPE_JPEG && function_exists('exif_read_data') ? (@exif_read_data($path)['Orientation'] ?? 1) : 1;
        $angle = [3 => 180, 6 => -90, 8 => 90][$turn] ?? 0;
        if ($angle) $picture = imagerotate($picture, $angle, 0);
        if (max(imagesx($picture), imagesy($picture)) > 2000) {
            $ratio = 2000 / max(imagesx($picture), imagesy($picture));
            $picture = imagescale($picture, (int) round(imagesx($picture) * $ratio), (int) round(imagesy($picture) * $ratio), IMG_BICUBIC);
        }
        imagealphablending($picture, false);
        imagesavealpha($picture, true);
        $final = $save(imagesx($picture), imagesy($picture), 'webp');
        $saved = imagewebp($picture, MEDIA_DIR . "/$final", 84);
    } else {
        $final = $save($width, $height, $kinds[$kind]);
        $saved = move_uploaded_file($path, MEDIA_DIR . "/$final");
    }
    if (!$saved) reply(['error' => 'The picture could not be saved. Please try again.'], 500);
    reply(['src' => "/media/$final"]);
}

// ---- Screens ----

function screen(string $title, string $body, bool $menu = true): never
{
    $site = site();
    header('Content-Type: text/html; charset=utf-8');
    header("Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
    $nav = $menu ? '<nav><a href="/admin/">Posts</a><a href="/admin/?page=settings">Login settings</a><a href="/blog/" target="_blank">View website</a><form method="post"><button name="action" value="logout">Log out</button></form></nav>' : '';
    echo '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">'
        . '<title>' . e($title) . ' | ' . e($site['name']) . ' admin</title><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">'
        . "<link rel=\"stylesheet\" href=\"/{$site['adminCss']}\"><script type=\"module\" src=\"/{$site['adminJs']}\"></script></head><body>"
        . '<header class="bar"><a href="/admin/"><img src="/assets/logo.svg" alt="' . e($site['name']) . ' admin" width="1530" height="260"></a>' . $nav . '</header>'
        . "<main>$body</main></body></html>";
    exit;
}

function field(string $label, string $name, string $value = '', string $extra = '', string $hint = ''): string
{
    $help = $hint !== '' ? "<small id=\"$name-hint\">$hint</small>" : '';
    return "<div class=\"field\"><label for=\"$name\">$label</label><input id=\"$name\" name=\"$name\" value=\"" . e($value) . '" ' . ($help ? "aria-describedby=\"$name-hint\" " : '') . "$extra>$help</div>";
}

function notice(?string $error, string $good = ''): string
{
    if ($error) return '<p class="notice bad" role="alert">' . e($error) . '</p>';
    return $good !== '' ? '<p class="notice" role="status">' . e($good) . '</p>' : '';
}

function setup_screen(?string $error): never
{
    $account = hosting_account() ?? 'u123456789';
    $password = 'type="password" required autocomplete="new-password"';
    screen('Set up', '<div class="narrow"><h1>Set up your admin area</h1><p>You only do this once.</p>' . notice($error)
        . '<form method="post"><input type="hidden" name="action" value="setup"><fieldset><legend>1. Your Hostinger database</legend>'
        . '<p>In Hostinger, open <b>Databases</b>, then <b>Management</b>, and create a new database. Copy its details here.</p>'
        . field('Database name', 'db_name', text('db_name', 64), 'required autocomplete="off"', "Starts with {$account}_")
        . field('Database username', 'db_user', text('db_user', 64), 'required autocomplete="off"', "Starts with {$account}_")
        . field('Database password', 'db_password', '', 'type="password" required autocomplete="off"')
        . '</fieldset><fieldset><legend>2. The login for your team</legend><p>Everyone who posts uses this one login.</p>'
        . field('Login ID', 'username', text('username', 100), 'required autocomplete="username"', 'A name or an email address')
        . field('Password', 'password', '', $password . ' minlength="' . MIN_PASSWORD . '"', 'At least ' . MIN_PASSWORD . ' characters. Use a different one from the database password.')
        . field('Password again', 'password_again', '', $password)
        . '</fieldset><button class="main">Finish setup</button></form></div>', false);
}

function login_screen(?string $error): never
{
    if ($error) http_response_code(401);
    screen('Log in', '<div class="narrow login"><h1>Log in</h1>' . notice($error) . '<form method="post"><input type="hidden" name="action" value="login">'
        . field('Login ID', 'username', text('username', 100), 'required autocomplete="username" autofocus')
        . field('Password', 'password', '', 'type="password" required autocomplete="current-password"')
        . '<button class="main">Log in</button></form><details><summary>Forgot the login?</summary><p>In Hostinger, open <b>File Manager</b> and go to the folder <b>growthandmetrics-private</b>, beside public_html. Delete <b>config.php</b>, then reload this page and set it up again with the same database. Your posts and pictures are kept.</p></details></div>', false);
}

function settings_screen(?string $error): never
{
    $login = query('SELECT username FROM gm_login WHERE id = 1')->fetchColumn();
    $new = 'type="password" required autocomplete="new-password"';
    screen('Login settings', '<div class="narrow"><h1>Login settings</h1><p>Changing these logs everyone else out. Do this when someone leaves the team.</p>' . notice($error, isset($_GET['saved']) ? 'The login is changed.' : '')
        . '<form method="post"><input type="hidden" name="action" value="settings">'
        . field('Login ID', 'username', (string) $login, 'required autocomplete="username"')
        . field('Current password', 'current', '', 'type="password" required autocomplete="current-password"')
        . field('New password', 'password', '', $new . ' minlength="' . MIN_PASSWORD . '"', 'At least ' . MIN_PASSWORD . ' characters')
        . field('New password again', 'password_again', '', $new) . '<button class="main">Change login</button></form></div>');
}

function list_screen(): never
{
    $views = ['all' => 'All'] + array_map(fn ($t) => $t['name'], TYPES) + ['draft' => 'Drafts', 'bin' => 'Bin'];
    $view = isset($_GET['view'], $views[$_GET['view']]) ? $_GET['view'] : 'all';
    [$where, $values] = match (true) {
        $view === 'all' => ["status <> 'bin'", []],
        isset(TYPES[$view]) => ["status <> 'bin' AND type = ?", [$view]],
        default => ['status = ?', [$view]],
    };
    $posts = query("SELECT id, type, slug, status, title, published_on, updated_at FROM gm_posts WHERE $where ORDER BY updated_at DESC, id DESC LIMIT 500", $values)->fetchAll();
    $tabs = '';
    foreach ($views as $key => $name) $tabs .= "<a href=\"/admin/?view=$key\"" . ($key === $view ? ' aria-current="page"' : '') . ">$name</a>";
    $rows = '';
    foreach ($posts as $post) {
        $edit = "/admin/?page=edit&amp;id={$post['id']}";
        $state = ['published' => 'Published', 'draft' => 'Draft', 'bin' => 'In the bin'][$post['status']];
        $title = e($post['title'] !== '' ? $post['title'] : 'Untitled');
        $buttons = $post['status'] === 'bin' ? '<button name="action" value="restore">Restore</button>' : '<button name="action" value="bin">Move to bin</button>';
        $view_link = $post['status'] === 'published' ? '<a href="' . e(post_path($post)) . '" target="_blank">View</a>' : '';
        $rows .= '<li><div><h2>' . ($post['status'] === 'bin' ? $title : "<a href=\"$edit\">$title</a>") . '</h2><p><span class="state ' . $post['status'] . "\">$state</span> " . TYPES[$post['type']]['one']
            . ($post['published_on'] ? ', ' . nice_date($post['published_on']) : '') . "</p></div><div class=\"row-actions\">$view_link"
            . ($post['status'] === 'bin' ? '' : "<a href=\"$edit\">Edit</a>") . "<form method=\"post\"><input type=\"hidden\" name=\"id\" value=\"{$post['id']}\">$buttons</form></div></li>";
    }
    $messages = ['bin' => 'The post is in the bin and no longer on the website. You can restore it there.', 'restored' => 'The post is restored as a draft. Open it and publish it to put it back on the website.'];
    screen('Posts', '<div class="wide"><div class="top"><h1>Posts</h1><a class="main" href="/admin/?page=edit">New post</a></div>' . notice(null, $messages[$_GET['done'] ?? ''] ?? '')
        . "<nav class=\"tabs\" aria-label=\"Show\">$tabs</nav>" . ($rows ? "<ul class=\"list\">$rows</ul>" : '<p class="empty">' . ($view === 'bin' ? 'The bin is empty.' : ($view === 'draft' ? 'No drafts.' : 'No posts here yet. Press New post to write the first one.')) . '</p>') . '</div>');
}

function edit_screen(): never
{
    $id = (int) ($_GET['id'] ?? 0);
    $post = $id ? query("SELECT * FROM gm_posts WHERE id = ? AND status <> 'bin'", [$id])->fetch() : null;
    if ($id && !$post) back_to();
    $post = $post ?: ['id' => '', 'version' => '', 'type' => 'blog', 'slug' => '', 'status' => 'draft', 'title' => '', 'summary' => '', 'body' => '', 'cover' => '', 'cover_alt' => '', 'author' => site()['name'], 'seo_title' => '', 'published_on' => '', 'meta_desc' => '', 'client' => '', 'services' => '', 'project_link' => ''];
    $types = '';
    foreach (TYPES as $key => $type) $types .= "<label><input type=\"radio\" name=\"type\" value=\"$key\"" . ($key === $post['type'] ? ' checked' : '') . "><span>{$type['one']}</span></label>";
    $tool = fn (string $do, string $label, string $face) => "<button type=\"button\" data-do=\"$do\" title=\"$label\" aria-label=\"$label\">$face</button>";
    $tools = $tool('h2', 'Heading', 'Heading') . $tool('h3', 'Smaller heading', 'Subheading') . $tool('bold', 'Bold', '<b>B</b>') . $tool('italic', 'Italic', '<i>I</i>')
        . $tool('bullets', 'Bullet list', 'Bullets') . $tool('numbers', 'Numbered list', '1. 2. 3.') . $tool('quote', 'Quote', 'Quote') . $tool('link', 'Link', 'Link') . $tool('image', 'Add a picture', 'Picture')
        . $tool('undo', 'Undo', 'Undo') . $tool('redo', 'Redo', 'Redo');
    screen($post['title'] !== '' ? $post['title'] : 'New post', '<form class="editor" id="editor" data-status="' . $post['status'] . '" data-site="' . e(site()['url']) . '">'
        . "<input type=\"hidden\" name=\"id\" value=\"{$post['id']}\"><input type=\"hidden\" name=\"version\" value=\"{$post['version']}\"><input type=\"hidden\" name=\"cover\" value=\"" . e($post['cover']) . '">'
        . '<div class="actions"><p id="state" role="status"></p><a id="view" target="_blank" hidden>View post</a><a id="preview" target="_blank" hidden>Preview</a><button type="button" id="secondary"></button><button type="button" class="main" id="primary"></button></div><p class="notice bad" id="problem" role="alert" hidden></p>'
        . '<div class="writing"><fieldset class="types"><legend>What are you adding?</legend>' . $types . '</fieldset>'
        . '<label class="sr" for="title">Title</label><textarea id="title" name="title" rows="1" maxlength="200" placeholder="Title">' . e($post['title']) . '</textarea>'
        . "<div class=\"tools\" role=\"toolbar\" aria-label=\"Formatting\">$tools</div>"
        . '<div class="ask" id="link-form" hidden><label for="link">Link address</label><input id="link" type="text" inputmode="url" placeholder="https://"><button type="button" id="link-save" class="main">Add link</button><button type="button" id="link-remove">Remove link</button><button type="button" id="link-cancel">Cancel</button></div>'
        . '<div class="ask" id="alt-form" hidden><label for="alt">Describe this picture</label><input id="alt" maxlength="300" placeholder="What does it show?"><button type="button" id="alt-save" class="main">Save description</button><button type="button" id="alt-remove">Remove picture</button></div>'
        . '<div id="body"></div><template id="content">' . $post['body'] . '</template></div>'
        . '<aside><section><h2>Cover picture</h2><div id="cover-view"></div><button type="button" id="cover-pick">Choose picture</button><button type="button" id="cover-clear" hidden>Remove</button>'
        . field('Describe the picture', 'cover_alt', $post['cover_alt'], 'maxlength="300"', 'Read aloud to blind visitors and used by Google.') . '</section>'
        . '<section id="project"><h2>About the project</h2>' . field('Client', 'client', $post['client'], 'maxlength="160"', 'Optional') . field('What you did', 'services', $post['services'], 'maxlength="200"', 'For example: Branding, website, Google Ads')
        . field('Project website', 'project_link', $post['project_link'], 'maxlength="400" inputmode="url" autocapitalize="none" placeholder="https://"', 'Optional. Visitors can open it from the project page.') . '</section>'
        . '<section><h2>Search and sharing</h2><div class="field"><label for="summary">Summary</label><textarea id="summary" name="summary" rows="4" maxlength="400" aria-describedby="summary-hint">' . e($post['summary']) . '</textarea><small id="summary-hint">Shown under the title in lists on your website. Left empty, the start of your text is used.</small></div>'
        . field('Title for Google', 'seo_title', $post['seo_title'], 'maxlength="200"', 'Optional. Left empty, the title is used.')
        . '<div class="field"><label for="meta_desc">Meta description</label><textarea id="meta_desc" name="meta_desc" rows="4" maxlength="400" aria-describedby="meta-hint">' . e($post['meta_desc']) . '</textarea><small id="meta-hint">The text under your title on Google. Aim for up to 155 characters. Left empty, the summary is used. <span id="meta-count"></span></small></div>'
        . field('Web address', 'slug', $post['slug'], 'maxlength="160" autocapitalize="none" spellcheck="false"', '<span id="address"></span>') . '</section>'
        . '<section><h2>Details</h2><div id="written-by">' . field('Written by', 'author', $post['author'], 'maxlength="120"') . '</div>' . field('Date shown', 'published_on', (string) $post['published_on'], 'type="date"') . '</section></aside>'
        . '<input type="file" id="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden></form>');
}

/** Brings a database from an earlier version up to date. Runs when somebody opens the admin area. */
function upgrade(): void
{
    update_tables();
    // Press releases were replaced by the portfolio. Any that were written are kept as news drafts.
    foreach (query("SELECT id, slug FROM gm_posts WHERE type = 'press'")->fetchAll() as $post) {
        query("UPDATE gm_posts SET type = 'news', slug = ?, status = IF(status = 'bin', 'bin', 'draft'), version = version + 1 WHERE id = ?", [free_slug('news', $post['slug'], (int) $post['id']), $post['id']]);
    }
}

// ---- What was asked for ----

function run(): void
{
    $action = is_string($_POST['action'] ?? null) ? $_POST['action'] : '';
    $posted = $_SERVER['REQUEST_METHOD'] === 'POST';
    $wants_json = ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === 'editor';
    if ($posted && !same_site()) {
        if ($wants_json) reply(['error' => 'Please open the admin area again and retry.'], 403);
        http_response_code(403);
        exit('Please open the admin area again and retry.');
    }

    if (!configured()) {
        $error = $action === 'setup' ? set_up() : null;
        if ($action === 'setup' && !$error) back_to();
        setup_screen($error);
    }
    if (!signed_in()) {
        if ($wants_json) reply(['error' => 'You are logged out. Your text is still here: log in again in a new tab, then come back and press the button again.', 'login' => true], 401);
        $error = $action === 'login' ? check_login(text('username', 100), secret('password')) : null;
        if ($action === 'login' && !$error) { sign_in(); back_to(); }
        login_screen($error);
    }

    upgrade();
    $id = (int) ($_POST['id'] ?? 0);
    if ($posted) {
        // PHP empties the whole form when an upload is over the server's limit.
        if ($action === '' && $wants_json) reply(['error' => 'That is too large to send. Use a smaller picture.'], 413);
        switch ($action) {
            case 'save': save_post();
            case 'image': save_image();
            case 'bin':
                query("UPDATE gm_posts SET status = 'bin', version = version + 1, updated_at = UTC_TIMESTAMP() WHERE id = ?", [$id]);
                back_to('?done=bin');
            case 'restore':
                query("UPDATE gm_posts SET status = 'draft', version = version + 1, updated_at = UTC_TIMESTAMP() WHERE id = ? AND status = 'bin'", [$id]);
                back_to('?done=restored');
            case 'logout':
                query('DELETE FROM gm_sessions WHERE token_hash = ?', [hash('sha256', $_COOKIE[COOKIE])]);
                set_cookie('', 1);
                back_to();
            case 'settings':
                $current = query('SELECT username FROM gm_login WHERE id = 1')->fetchColumn();
                $username = text('username', 100);
                $error = $username === '' ? 'Choose a login ID.' : password_problem(secret('password'), secret('password_again'));
                $error ??= check_login((string) $current, secret('current')) ? 'The current password is not right.' : null;
                if ($error) settings_screen($error);
                save_login($username, secret('password'));
                sign_in();
                back_to('?page=settings&saved=1');
        }
        back_to();
    }

    switch ($_GET['page'] ?? '') {
        case 'edit': edit_screen();
        case 'settings': settings_screen(null);
        case 'preview':
            $post = query('SELECT * FROM gm_posts WHERE id = ?', [(int) ($_GET['id'] ?? 0)])->fetch();
            if (!$post) back_to();
            show_post($post, true);
            exit;
    }
    list_screen();
}

header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex');
header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
try {
    run();
} catch (Throwable $error) {
    error_log((string) $error);
    if (($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === 'editor') reply(['error' => 'The website could not reach its database, so nothing was saved. Your text is still here. Please try again in a minute.'], 500);
    http_response_code(503);
    screen('Not available', '<div class="narrow"><h1>Something went wrong</h1><p>The website could not reach its database. Please try again in a few minutes. If it keeps happening, check in Hostinger that the database still exists and its password has not changed.</p></div>', false);
}
