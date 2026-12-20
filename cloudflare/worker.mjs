// Cloudflare Pages advanced mode. Read published assets only. No credentials or user input go upstream.
const github = 'https://jujubeans85.github.io';
const drop = 'https://jimbo-film-drop.xntfsstt5z.chatgpt.site/';
const mounts = ['/os','/listen','/print','/gifts','/watch','/chloe','/mimi','/mimi/countdown','/jimbo'];
const fm = '/ios/juice-j-fm';
const film = '/little-buddy-v10';
const robot = 'noindex, nofollow, noarchive';
const personal = /^\/(chloe|mimi|jimbo|print|gifts)(\/|$)/;
const only = (file, names) => names.split(' ').includes(file);

export function source(path) {
  if (path.startsWith('/os/')) {
    const file = path.slice(4);
    if (!file) return '/juice-os/';
    // The app checks an exact digest for each offline file. Do not transform or canonicalise its HTML.
    if (/^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9._-]+\.(?:html|js|mjs|json|css|webmanifest|txt|pdf|zip|png|webp|jpeg|jpg|svg|woff2?|ico|mp3|wav|mp4)$/i.test(file) ||
        /^apps\/[a-z0-9_-]+\/$/.test(file)) return '/juice-os/'+file;
    return null;
  }
  if (path === '/listen/' || only(path,'/listen/index.html /listen/listener.css /listen/listener.js')) return fm+path;
  // The original listener uses ../ for the engine, recording files and shared stylesheet.
  if (only(path,'/engine.js /station-config.js /station-package.js /style.css /tunnel.jpg /audio/jetty.mp3 /audio/spool.mp3 /audio/servo.mp3 /audio/gravels.mp3')) return fm+path;
  if (only(path,'/watch/ /watch/index.html /watch/Little-Buddy-V10.mp4 /watch/v7poster.jpg')) return film+path.slice(6);
  if (only(path,'/mimi/ /mimi/index.html /mimi/data.js /mimi/app.js /mimi/style.css')) return '/FONT_JUICE/mimi21'+path.slice(5);
  if (only(path,'/mimi/countdown/ /mimi/countdown/index.html /mimi/countdown/app.js /mimi/countdown/styles.css')) return '/FONT_JUICE/birthday-countdown'+path.slice(15);
  if (only(path,'/chloe/ /chloe/index.html /chloe/daily.js /chloe/daily-messages.js /chloe/identity.webmanifest /chloe/chlo-28-days.ics') ||
      /^\/chloe\/identity\/(?:icon-(?:180|192|512)\.png|icon\.svg|identity\.css|share\.(?:png|svg))$/.test(path)) return '/clobo'+path.slice(6);
  if (only(path, '/jimbo/ /jimbo/index.html')) return '/ios/jimbo-drop/';
  return null;
}
function protect(response, path) {
  const headers=new Headers(response.headers);
  if (personal.test(path)) {
    headers.set('X-Robots-Tag',robot);
    headers.set('Cache-Control','private, no-store');
  }
  headers.set('Referrer-Policy','no-referrer');
  headers.set('X-Content-Type-Options','nosniff');
  return new Response(response.body,{status:response.status,headers});
}
function error(code, request) {
  return new Response(request.method==='HEAD'?null:code===404?'Page not found.':'This page is temporarily unavailable. Please try again.',{
    status:code,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':robot}
  });
}
export async function handle(request, env, upstream=fetch) {
  const url=new URL(request.url);
  const path=url.pathname;
  const head=request.method==='HEAD';
  if (!head && request.method!=='GET') return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  if (mounts.includes(path)) {
    url.pathname+='/';
    return protect(Response.redirect(url.toString(),308),path);
  }
  const remote=source(path);
  if (!remote) {
    if (only(path,'/ /index.html /base.css /home.css /cards.js /cards.css /mark.svg /robots.txt /gifts/ /print/ /gifts/index.html /print/index.html /404.html')) {
      return protect(await env.ASSETS.fetch(request),path);
    }
    return error(404,request);
  }
  const range=request.headers.get('Range');
  const headers = new Headers();
  if (range && /^bytes=(?:\d+-\d*|-\d+)$/i.test(range) && /\.(?:mp4|mp3|pdf|zip)$/.test(path)) headers.set('Range',range);
  let res;
  try {
    res=await upstream(github+remote,{method:head?'HEAD':'GET',headers,redirect:'manual'});
  } catch { return error(502,request); }
  if (res.status===404) return error(404,request);
  if (res.status===416) return new Response(null,{status:416,headers:{'Content-Range':res.headers.get('Content-Range')||'bytes */*'}});
  if (![200,206].includes(res.status)) return error(502,request);
  const pass=new Headers({'Cache-Control':'no-cache, no-transform'});
  for(const name of ['Content-Type','Accept-Ranges','Content-Range','Content-Disposition','Content-Language']) {
    if(res.headers.has(name)) pass.set(name,res.headers.get(name));
  }
  if (/\.mjs$/i.test(path)) pass.set('Content-Type','text/javascript; charset=utf-8');
  if (/\.webmanifest$/i.test(path)) pass.set('Content-Type','application/manifest+json');
  if (/\.ics$/i.test(path)) pass.set('Content-Type','text/calendar; charset=utf-8');
  let body=head?null:res.body;
  if (path.startsWith('/jimbo/')) {
    // Preserve the real file shelf origin for sign-in and uploads. Never proxy a user's files or a POST.
    if (!head && !(await res.text()).includes('href="'+drop+'"')) return error(502,request);
    return protect(Response.redirect(drop,302),path);
  }
  if (!head && (path.endsWith('/') || path.endsWith('/index.html'))) {
    if (path.startsWith('/mimi/')) {
      body=(await res.text()).replace('href="../birthday-countdown/"','href="/mimi/countdown/"')
        .replace('href="../index.html?fish=', 'href="/mimi/?fish=');
    } else if (path.startsWith('/chloe/')) {
      body=(await res.text()).replaceAll(github+'/clobo/',url.origin+'/chloe/')
        .replaceAll('webcal://jujubeans85.github.io/clobo/', 'webcal://'+url.host+'/chloe/');
    } else if (path.startsWith('/watch/')) {
      body=(await res.text()).replaceAll(github+film+'/',url.origin+'/watch/');
    }
  }
  if (head && res.headers.has('Content-Length') && !res.headers.has('Content-Encoding') && !/html/.test(pass.get('Content-Type')||'')) pass.set('Content-Length',res.headers.get('Content-Length'));
  return protect(new Response(body,{status:res.status,headers:pass}),path);
}
export default {fetch(request,env) { return handle(request,env); }};
