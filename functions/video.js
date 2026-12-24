export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const folder = url.searchParams.get("folder");

  if (!folder) {
    return new Response("Parameter folder tidak ditemukan.", { status: 400 });
  }

  const supabaseUrl = env.SUPABASE_URL;
  const supabaseKey = env.SUPABASE_KEY;

  try {
    const response = await fetch(
      `${supabaseUrl}/rest/v1/videos_list?access_code=eq.${encodeURIComponent(folder)}&select=name,access_code,thumbnail_url`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
      }
    );

    const data = await response.json();
    const video = data && data[0];

    const title = video?.name || "Video";
    const image = video?.thumbnail_url || "";
    const code = video?.access_code || folder;

    const html = `<!DOCTYPE html>
<html lang="id">
  <head>
    <meta charset="UTF-8">
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="video mp4." />
    <meta name="twitter:image" content="${image}" />
    
    <meta property="og:title" content="${title}" />
    <meta property="og:image" content="${image}" />
    <meta http-equiv="refresh" content="2; url=/player.html?folder=${code}" />
  </head>
  <body style="background:#000; color:#fff; text-align:center; padding-top:100px; font-family:sans-serif;">
    <h1>${title}</h1>
    <p>.....</p>
  </body>
</html>`;

    return new Response(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
      },
    });
  } catch (err) {
    return new Response("Terjadi kesalahan: " + err.message, { status: 500 });
  }
}
