<?php
// Shared by posts.php (public pages) and admin/index.php (the private admin area).
declare(strict_types=1);

const TYPES = [
    'blog' => ['name' => 'Blog', 'one' => 'Blog post', 'schema' => 'BlogPosting', 'title' => 'The blog',
        'desc' => 'Practical articles on search, AI answers, ads, social media and websites from Growth And Metrics.'],
    'news' => ['name' => 'News', 'one' => 'News', 'schema' => 'NewsArticle', 'title' => 'News',
        'desc' => 'News and announcements from Growth And Metrics.'],
    'portfolio' => ['name' => 'Portfolio', 'one' => 'Portfolio', 'schema' => 'CreativeWork', 'title' => 'Our work',
        'desc' => 'Projects by Growth And Metrics: websites, branding, search, ads and social media.'],
];

ini_set('display_errors', '0');
date_default_timezone_set('UTC');
mb_internal_encoding('UTF-8');

// Everything private lives beside public_html, never inside it: the database details and the
// uploaded pictures. Each Git deployment deletes files in public_html that are not in the repository.
define('WEB_ROOT', dirname(__DIR__));
define('PRIVATE_DIR', dirname(WEB_ROOT) . '/growthandmetrics-private');
define('CONFIG_FILE', PRIVATE_DIR . '/config.php');
define('MEDIA_DIR', PRIVATE_DIR . '/media');

function site(): array
{
    static $site;
    return $site ??= json_decode(file_get_contents(__DIR__ . '/site.json'), true);
}

function e(?string $text): string
{
    return htmlspecialchars((string) $text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function configured(): bool
{
    return is_file(CONFIG_FILE);
}

function connect(array $c): PDO
{
    return new PDO("mysql:host=localhost;dbname={$c['name']};charset=utf8mb4", $c['user'], $c['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
}

function db(): PDO
{
    static $db;
    return $db ??= connect(require CONFIG_FILE);
}

function query(string $sql, array $values = []): PDOStatement
{
    $statement = db()->prepare($sql);
    $statement->execute($values);
    return $statement;
}

/** The columns that came after the first version, added to databases that were set up before them. */
const LATER_COLUMNS = ['meta_desc' => 400, 'client' => 160, 'services' => 200, 'project_link' => 400];

function update_tables(): void
{
    $have = query('SHOW COLUMNS FROM gm_posts')->fetchAll(PDO::FETCH_COLUMN);
    foreach (LATER_COLUMNS as $name => $length) {
        if (!in_array($name, $have, true)) db()->exec("ALTER TABLE gm_posts ADD COLUMN $name VARCHAR($length) NOT NULL DEFAULT ''");
    }
}

function create_tables(PDO $db): void
{
    $end = 'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
    $db->exec("CREATE TABLE IF NOT EXISTS gm_posts (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        type VARCHAR(10) NOT NULL, slug VARCHAR(160) NOT NULL, status VARCHAR(10) NOT NULL,
        title VARCHAR(200) NOT NULL, summary VARCHAR(400) NOT NULL, body MEDIUMTEXT NOT NULL,
        cover VARCHAR(200) NOT NULL, cover_alt VARCHAR(300) NOT NULL, author VARCHAR(120) NOT NULL,
        seo_title VARCHAR(200) NOT NULL, published_on DATE NULL, updated_at DATETIME NOT NULL,
        version INT UNSIGNED NOT NULL DEFAULT 1,
        UNIQUE KEY address (type, slug), KEY listing (status, type, published_on)) $end");
    $db->exec("CREATE TABLE IF NOT EXISTS gm_old_addresses (
        type VARCHAR(10) NOT NULL, slug VARCHAR(160) NOT NULL, post_id INT UNSIGNED NOT NULL,
        PRIMARY KEY (type, slug)) $end");
    $db->exec("CREATE TABLE IF NOT EXISTS gm_login (
        id TINYINT UNSIGNED PRIMARY KEY, username VARCHAR(100) NOT NULL, password_hash VARCHAR(255) NOT NULL) $end");
    $db->exec("CREATE TABLE IF NOT EXISTS gm_sessions (
        token_hash CHAR(64) PRIMARY KEY, expires_at DATETIME NOT NULL) $end");
    $db->exec("CREATE TABLE IF NOT EXISTS gm_failed_logins (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, ip VARCHAR(45) NOT NULL, failed_at DATETIME NOT NULL,
        KEY recent (failed_at, ip)) $end");
}

function post_path(array $post): string
{
    return "/{$post['type']}/{$post['slug']}/";
}

function nice_date(?string $date): string
{
    return $date ? date('j F Y', strtotime($date)) : '';
}

function plain_text(string $html): string
{
    $text = html_entity_decode(strip_tags(preg_replace('~</(p|h2|h3|li|blockquote|figcaption)>|<br>~', ' ', $html)), ENT_QUOTES | ENT_HTML5, 'UTF-8');
    return trim(preg_replace('/\s+/u', ' ', $text));
}

function shorten(string $text, int $length): string
{
    if (mb_strlen($text) <= $length) return $text;
    return rtrim(preg_replace('/\s+\S*$/u', '', mb_substr($text, 0, $length)), ' ,.;:') . '…';
}

/** The written summary, or the beginning of the text when there is none. */
function summary(array $post): string
{
    return $post['summary'] !== '' ? $post['summary'] : shorten(plain_text($post['body']), 155);
}

/** What Google shows: the meta description if one is written, or else the summary. */
function meta_description(array $post): string
{
    $text = ($post['meta_desc'] ?? '') !== '' ? $post['meta_desc'] : summary($post);
    return $text !== '' ? $text : TYPES[$post['type']]['desc'];
}

/** An <img> tag. Uploaded files carry their size in the name, which keeps the page from jumping. */
function image(string $src, string $alt, string $extra = 'loading="lazy"'): string
{
    $size = preg_match('~-(\d+)x(\d+)\.\w+$~', $src, $m) ? " width=\"$m[1]\" height=\"$m[2]\"" : '';
    return '<img src="' . e($src) . '" alt="' . e($alt) . "\"$size $extra>";
}

/** Keeps only the simple formatting the editor offers. Scripts, styles and unknown tags are dropped. */
function clean_html(string $html): string
{
    if (trim($html) === '') return '';
    $doc = new DOMDocument();
    $before = libxml_use_internal_errors(true);
    $doc->loadHTML('<!DOCTYPE html><html><head><meta http-equiv="Content-Type" content="text/html; charset=utf-8"></head><body>' . $html . '</body></html>');
    libxml_clear_errors();
    libxml_use_internal_errors($before);
    $body = $doc->getElementsByTagName('body')->item(0);
    return $body ? trim(preg_replace('~<p>(\s|<br>)*</p>~u', '', clean_children($body))) : '';
}

function clean_children(DOMNode $parent): string
{
    $out = '';
    foreach ($parent->childNodes as $node) {
        if ($node instanceof DOMText) { $out .= htmlspecialchars($node->data, ENT_NOQUOTES, 'UTF-8'); continue; }
        if (!$node instanceof DOMElement) continue;
        $tag = strtolower($node->tagName);
        if (in_array($tag, ['script', 'style', 'iframe', 'object', 'embed', 'template', 'svg', 'math', 'noscript', 'form'], true)) continue;
        if ($tag === 'br' || $tag === 'hr') { $out .= "<$tag>"; continue; }
        if ($tag === 'img') {
            $src = $node->getAttribute('src');
            if (is_media($src)) $out .= image($src, $node->getAttribute('alt'));
            continue;
        }
        $inside = clean_children($node);
        if ($tag === 'a') {
            $href = trim($node->getAttribute('href'));
            $safe = preg_match('~^(https?://|mailto:|tel:|/(?![/\\\\])|#)~i', $href);
            $out .= $safe ? '<a href="' . e($href) . "\">$inside</a>" : $inside;
        } elseif (in_array($tag, ['p', 'h2', 'h3', 'strong', 'em', 'u', 's', 'ul', 'ol', 'li', 'blockquote', 'code', 'pre'], true)) {
            $out .= "<$tag>$inside</$tag>";
        } else {
            $out .= $inside;
        }
    }
    return $out;
}

function is_media(string $src): bool
{
    return (bool) preg_match('~^/media/[a-z0-9-]+\.(webp|jpg|png|gif)$~', $src);
}

/** Puts content into the site's own header and footer, which src/build.mjs writes to frame.html. */
function show_page(array $page): void
{
    $site = site();
    $title = $page['title'];
    $html = strtr(file_get_contents(__DIR__ . '/frame.html'), [
        '{{title}}' => e($title),
        '{{desc}}' => e($page['desc']),
        '{{path}}' => e($page['path']),
        '{{type}}' => $page['type'] ?? 'website',
        '{{image}}' => e($site['url'] . (($page['image'] ?? '') ?: '/assets/share.png')),
        '{{robots}}' => empty($page['hidden']) ? 'max-image-preview:large' : 'noindex',
        '"{{markup}}"' => substr(json_encode($page['markup'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_INVALID_UTF8_SUBSTITUTE), 1, -1),
        '{{body}}' => $page['body'],
        'href="/blog/" data-nav' => 'href="/blog/"' . ($page['path'] === '/blog/' ? ' aria-current="page"' : ''),
        'href="/portfolio/" data-nav' => 'href="/portfolio/"' . ($page['path'] === '/portfolio/' ? ' aria-current="page"' : ''),
    ]);
    header('Content-Type: text/html; charset=utf-8');
    echo $html;
}

function show_post(array $post, bool $preview = false): void
{
    $type = TYPES[$post['type']];
    $path = post_path($post);
    $site = site();
    $author = $post['author'] !== '' ? $post['author'] : $site['name'];
    $date = $post['published_on'] ?? gmdate('Y-m-d');
    $trail = [['Home', '/'], [$type['name'], "/{$post['type']}/"], [$post['title'], $path]];
    $work = $post['type'] === 'portfolio';
    $more = query("SELECT * FROM gm_posts WHERE status = 'published' AND id <> ? AND (type = 'portfolio') = ? ORDER BY type = ? DESC, published_on DESC, id DESC LIMIT 3", [$post['id'], (int) $work, $post['type']])->fetchAll();
    $about = '<p class="post-meta"><span>' . e($author) . '</span><time datetime="' . e($date) . '">' . nice_date($date) . '</time></p>';
    if ($work) {
        $facts = '';
        foreach (['Client' => $post['client'] ?? '', 'What we did' => $post['services'] ?? ''] as $label => $value) {
            if ($value !== '') $facts .= "<div><dt>$label</dt><dd>" . e($value) . '</dd></div>';
        }
        $link = $post['project_link'] ?? '';
        if ($link !== '') $facts .= '<div><dt>Website</dt><dd><a href="' . e($link) . '" target="_blank" rel="noopener">' . e(preg_replace('~^https?://(www\.)?|/$~i', '', $link)) . '</a></dd></div>';
        $about = $facts !== '' ? "<dl class=\"work-facts\">$facts</dl>" : '';
    }
    $body = ($preview ? '<p class="preview-note">Preview. Only people who are logged in can see this page. <a href="/admin/?page=edit&amp;id=' . (int) $post['id'] . '">Back to editing</a></p>' : '')
        . '<article><header class="head wall post-head"><div class="copy">' . crumbs($trail) . '<h1>' . e($post['title']) . '</h1>'
        . $about . '</div></header>'
        . ($post['cover'] !== '' ? '<figure class="post-cover">' . image($post['cover'], $post['cover_alt'], 'fetchpriority="high"') . '</figure>' : '')
        . ($post['body'] !== '' ? '<div class="section post-body">' . $post['body'] . '</div>' : '') . '</article>'
        . ($more ? '<section class="section grey"><h2>' . ($work ? 'More work' : 'Read next') . '</h2><div class="posts">' . implode('', array_map('card', $more)) . '</div></section>' : '');
    show_page([
        'title' => $post['seo_title'] !== '' ? $post['seo_title'] : $post['title'] . ' | ' . $site['name'],
        'desc' => meta_description($post), 'path' => $path, 'type' => 'article', 'image' => $post['cover'], 'hidden' => $preview, 'body' => $body,
        'markup' => [array_filter([
            '@type' => $type['schema'], '@id' => $site['url'] . $path . '#article', ($work ? 'name' : 'headline') => $post['title'], 'description' => meta_description($post),
            'image' => $post['cover'] !== '' ? $site['url'] . $post['cover'] : null,
            'datePublished' => $date, 'dateModified' => max($date, substr($post['updated_at'], 0, 10)),
            'author' => $work || $author === $site['name'] ? ['@id' => $site['url'] . '/#organization'] : ['@type' => 'Person', 'name' => $author],
            'publisher' => ['@id' => $site['url'] . '/#organization'], 'mainEntityOfPage' => $site['url'] . $path,
        ]), breadcrumb_markup($trail)],
    ]);
}

function card(array $post): string
{
    // The heading beside the picture already names the post, so the picture is decoration here.
    $picture = $post['cover'] !== '' ? image($post['cover'], '') : '<span class="no-cover" aria-hidden="true">' . e(TYPES[$post['type']]['name']) . '</span>';
    $about = '<span>' . e(TYPES[$post['type']]['name']) . '</span><time datetime="' . e($post['published_on']) . '">' . nice_date($post['published_on']) . '</time>';
    if ($post['type'] === 'portfolio') {
        $about = implode('', array_map(fn ($text) => '<span>' . e($text) . '</span>', array_filter([$post['client'] ?? '', $post['services'] ?? ''], 'strlen')));
    }
    return '<article class="post-card"><div class="post-picture">' . $picture . '</div>' . ($about !== '' ? "<p class=\"post-meta\">$about</p>" : '')
        . '<h3><a href="' . e(post_path($post)) . '">' . e($post['title']) . '</a></h3><p>' . e(summary($post)) . '</p></article>';
}

function crumbs(array $trail): string
{
    $last = count($trail) - 1;
    $items = '';
    foreach ($trail as $i => [$name, $path]) {
        $items .= $i === $last ? '<li aria-current="page">' . e($name) . '</li>' : '<li><a href="' . e($path) . '">' . e($name) . '</a></li>';
    }
    return "<nav aria-label=\"Breadcrumb\"><ol class=\"crumbs\">$items</ol></nav>";
}

function breadcrumb_markup(array $trail): array
{
    $items = [];
    foreach ($trail as $i => [$name, $path]) $items[] = ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $name, 'item' => site()['url'] . $path];
    return ['@type' => 'BreadcrumbList', 'itemListElement' => $items];
}
