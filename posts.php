<?php
// Public pages for blog posts, news and the portfolio. .htaccess sends their addresses here.
declare(strict_types=1);
require __DIR__ . '/app/lib.php';

function not_found(): void
{
    http_response_code(404);
    header('Content-Type: text/html; charset=utf-8');
    readfile(WEB_ROOT . '/404.html');
}

function go(string $path): void
{
    header("Location: $path", true, 301);
}

function show_media(string $name): void
{
    $file = MEDIA_DIR . '/' . $name;
    if (!is_media("/media/$name") || !is_file($file)) { not_found(); return; }
    $types = ['webp' => 'image/webp', 'jpg' => 'image/jpeg', 'png' => 'image/png', 'gif' => 'image/gif'];
    header('Content-Type: ' . $types[pathinfo($name, PATHINFO_EXTENSION)]);
    header('Content-Length: ' . filesize($file));
    header('Cache-Control: public, max-age=31536000, immutable');
    readfile($file);
}

function show_sitemap(): void
{
    $posts = configured() ? query("SELECT type, slug, updated_at FROM gm_posts WHERE status = 'published' ORDER BY published_on DESC, id DESC LIMIT 40000")->fetchAll() : [];
    $urls = [];
    foreach ($posts as $post) {
        $day = substr($post['updated_at'], 0, 10);
        $list = "/{$post['type']}/";
        $urls[$list] = max($urls[$list] ?? '', $day);
        $urls[post_path($post)] = $day;
    }
    header('Content-Type: application/xml; charset=utf-8');
    echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n" . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
    foreach ($urls as $path => $day) echo '<url><loc>' . e(site()['url'] . $path) . "</loc><lastmod>$day</lastmod></url>\n";
    echo "</urlset>\n";
}

function show_list(string $type): void
{
    $info = TYPES[$type];
    $size = 12;
    $page = max(1, (int) ($_GET['page'] ?? 1));
    $total = configured() ? (int) query("SELECT COUNT(*) FROM gm_posts WHERE status = 'published' AND type = ?", [$type])->fetchColumn() : 0;
    $pages = max(1, (int) ceil($total / $size));
    if ($page > $pages) { not_found(); return; }
    $posts = $total ? query("SELECT * FROM gm_posts WHERE status = 'published' AND type = ? ORDER BY published_on DESC, id DESC LIMIT $size OFFSET " . ($page - 1) * $size, [$type])->fetchAll() : [];

    $tabs = '';
    if ($type !== 'portfolio') {
        foreach (['blog', 'news'] as $key) $tabs .= "<a href=\"/$key/\"" . ($key === $type ? ' aria-current="page"' : '') . '>' . TYPES[$key]['name'] . '</a>';
        $tabs = "<nav class=\"post-tabs\" aria-label=\"Kinds of posts\">$tabs</nav>";
    }
    $next = '';
    if ($pages > 1) {
        $next = '<nav class="post-pages" aria-label="More pages">'
            . ($page > 1 ? '<a rel="prev" href="' . ($page === 2 ? "/$type/" : "/$type/?page=" . ($page - 1)) . '">Newer</a>' : '')
            . "<span>Page $page of $pages</span>"
            . ($page < $pages ? "<a rel=\"next\" href=\"/$type/?page=" . ($page + 1) . '">Older</a>' : '') . '</nav>';
    }
    $empty = '<div class="no-posts"><h2>Nothing here yet</h2><p class="lede">' . ($type === 'portfolio' ? 'Our projects' : 'New posts') . ' will appear here. Until then, the services pages explain how we work.</p><div class="buttons"><a class="button" href="/services/"><span data-text="See all services">See all services</span></a></div></div>';
    $path = "/$type/" . ($page > 1 ? "?page=$page" : '');
    $trail = [['Home', '/'], [$info['name'], "/$type/"]];
    $letter = 0;
    $words = array_map(function ($word) use (&$letter) {
        $out = '';
        foreach (mb_str_split($word) as $c) $out .= '<i style="--i:' . $letter++ . '">' . e($c) . '</i>';
        return "<span class=\"word\">$out</span>";
    }, explode(' ', $info['title']));

    show_page([
        'title' => (['blog' => 'Digital Marketing Blog', 'portfolio' => 'Portfolio'][$type] ?? $info['title']) . ($page > 1 ? ", page $page" : '') . ' | ' . site()['name'],
        'desc' => $info['desc'], 'path' => $path, 'hidden' => !$total,
        'body' => '<section class="head wall posts-head"><div class="copy">' . crumbs($trail) . "<h1><span class=\"sr\">{$info['title']}</span><span class=\"rise\" aria-hidden=\"true\">" . implode(' ', $words) . "</span></h1><p class=\"lede\">{$info['desc']}</p></div></section>"
            . "<section class=\"section posts-section\">$tabs"
            . ($posts ? "<h2 class=\"sr\">Latest</h2><div class=\"posts" . ($page === 1 ? ' first' : '') . '">' . implode('', array_map('card', $posts)) . "</div>$next" : $empty) . '</section>',
        'markup' => [['@type' => 'CollectionPage', '@id' => site()['url'] . $path . '#page', 'url' => site()['url'] . $path, 'name' => $info['title'], 'description' => $info['desc'], 'isPartOf' => ['@id' => site()['url'] . '/#website']], breadcrumb_markup($trail)],
    ]);
}

function route(): void
{
    $path = (string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    if ($path === '/sitemap-posts.xml') { show_sitemap(); return; }
    if (preg_match('~^/media/([^/]+)$~', $path, $m)) { show_media($m[1]); return; }
    if (!preg_match('~^/(blog|news|portfolio)(?:/([a-z0-9-]+))?(/?)$~', $path, $m)) { not_found(); return; }
    [, $type, $slug, $slash] = $m;
    if ($slash === '') { go("$path/"); return; }
    if ($slug === '') { show_list($type); return; }
    if (!configured()) { not_found(); return; }

    $post = query("SELECT * FROM gm_posts WHERE type = ? AND slug = ? AND status = 'published'", [$type, $slug])->fetch();
    if ($post) { show_post($post); return; }
    $moved = query("SELECT p.type, p.slug FROM gm_old_addresses o JOIN gm_posts p ON p.id = o.post_id WHERE o.type = ? AND o.slug = ? AND p.status = 'published'", [$type, $slug])->fetch();
    if ($moved) go(post_path($moved)); else not_found();
}

header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-cache');
ob_start();
try {
    route();
} catch (Throwable $error) {
    error_log((string) $error);
    ob_clean();
    http_response_code(503);
    header('Retry-After: 300');
    header('Content-Type: text/html; charset=utf-8');
    echo '<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Back shortly</title><body style="font:1.1rem/1.6 sans-serif;max-width:34rem;margin:15vh auto;padding:0 1.5rem"><h1>This page will be back shortly</h1><p>Please try again in a few minutes, or go to the <a href="/">home page</a>.</p></body></html>';
}
ob_end_flush();
