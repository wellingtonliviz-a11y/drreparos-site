(function () {
  // A página de cada serviço pode trocar a mensagem com data-msg="..." no <body>.
  var MSG = document.body.getAttribute("data-msg") || "Olá! Vi o site da Dr. Reparos e gostaria de um orçamento.";
  var ZAP = "https://wa.me/5512997135447?text=" + encodeURIComponent(MSG);
  document.querySelectorAll(".js-zap").forEach(function (a) {
    a.href = ZAP; a.target = "_blank"; a.rel = "noopener";
  });

  var ano = document.getElementById("ano");
  if (ano) ano.textContent = new Date().getFullYear();

  var user = (typeof INSTAGRAM_USUARIO === "string" ? INSTAGRAM_USUARIO : "").replace("@", "").trim();
  var temInsta = user && user !== "SEU_INSTAGRAM";
  var urlInsta = "https://www.instagram.com/" + user + "/";
  var botao = document.getElementById("link-insta");
  var rodape = document.getElementById("link-insta-rodape");
  if (temInsta) {
    if (botao) { botao.href = urlInsta; botao.textContent = "Ver mais no Instagram @" + user; }
    if (rodape) { rodape.href = urlInsta; rodape.textContent = "@" + user; }
  } else {
    if (botao) botao.parentNode.style.display = "none";
    if (rodape) rodape.parentNode.style.display = "none";
  }

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
  }

  var galeria = document.getElementById("galeria");
  if (!galeria) return;  // páginas de serviço não têm a galeria
  var lista = typeof TRABALHOS !== "undefined" ? TRABALHOS : [];

  if (!lista.length) {
    // Enquanto não houver fotos cadastradas, mostra os serviços como cartões.
    ["Suporte de TV", "Chuveiro elétrico", "Fechadura eletrônica",
     "Caixa d'água", "Cortinas e persianas", "Quadros e prateleiras"].forEach(function (t) {
      var c = el("div", "card card--vazio");
      c.appendChild(el("span", "card__ic", "📷"));
      c.appendChild(el("b", null, t));
      c.appendChild(el("small", null, "foto em breve"));
      galeria.appendChild(c);
    });
    return;
  }

  lista.forEach(function (t) {
    var a = el("a", "card");
    a.href = t.instagram || (temInsta ? urlInsta : t.foto);
    a.target = "_blank"; a.rel = "noopener";
    var img = el("img");
    img.src = t.foto; img.loading = "lazy"; img.width = 512; img.height = 640;
    img.alt = t.titulo + (t.local ? " - " + t.local : "") + " - Dr. Reparos";
    var moldura = el("span", "card__foto");
    moldura.appendChild(img);
    a.appendChild(moldura);
    var leg = el("span", "card__leg");
    leg.appendChild(el("b", null, t.titulo));
    if (t.local) leg.appendChild(el("small", null, t.local));
    a.appendChild(leg);
    galeria.appendChild(a);
  });
})();

/* Acessos do site (relatório no ERP da Dr. Reparos, em "Acessos do site").
   Não guarda nome, IP nem cookie: só um código aleatório da visita (30 min), a página,
   o domínio de onde a pessoa veio e o tipo de aparelho. Robôs e o próprio dono não contam. */
(function () {
  var API = "https://dr-reparos-erp-production.up.railway.app/api/site/visita";
  try {
    if (location.search.indexOf("nao_contar=1") !== -1) localStorage.setItem("dr_nao_contar", "1");
    if (localStorage.getItem("dr_nao_contar")) return;
  } catch (e) {}
  if (navigator.webdriver || /bot|crawl|spider|lighthouse|headless/i.test(navigator.userAgent)) return;
  if (!/drreparos\.livizsoftware\.com\.br$/.test(location.hostname)) return;   // prévias e testes não contam

  function codigoVisita() {
    var agora = Date.now(), salvo = null;
    try { salvo = JSON.parse(localStorage.getItem("dr_visita") || "null"); } catch (e) {}
    if (!salvo || !salvo.c || agora - salvo.t > 30 * 60 * 1000) {
      salvo = {c: Math.random().toString(36).slice(2, 12) + agora.toString(36)};
    }
    salvo.t = agora;
    try { localStorage.setItem("dr_visita", JSON.stringify(salvo)); } catch (e) {}
    return salvo.c;
  }

  function enviar(evento) {
    var dados = JSON.stringify({v: codigoVisita(), p: location.pathname, e: evento,
                                r: evento === "pagina" ? document.referrer.split("?")[0] : ""});
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(API, new Blob([dados], {type: "text/plain"}))) return;
    } catch (e) {}
    try { fetch(API, {method: "POST", body: dados, mode: "no-cors", keepalive: true, headers: {"Content-Type": "text/plain"}}); } catch (e) {}
  }

  enviar("pagina");
  document.querySelectorAll(".js-zap").forEach(function (a) {
    a.addEventListener("click", function () { enviar("whatsapp"); });
  });
})();
