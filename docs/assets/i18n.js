(() => {
  const dict = {
    en: {
      skip: "Skip to content",
      "nav.workspace": "Workspace",
      "nav.workflow": "Scaling",
      "nav.rules": "Rules",
      "nav.skills": "Skills",
      "nav.examples": "Examples",
      "nav.install": "Install CLI",
      "nav.langLabel": "Switch language to Turkish",
      "hero.pill1": "v1.0.0 · MIT License",
      "hero.pill2": "Node.js 18+ · offline CLI",
      "hero.h1": "Multi-agent CLI for AI teams",
      "hero.lead": "18 linked skills, 8 slash commands and 7 offline validators that score tasks, enforce file ownership and require fresh test proof.",
      "hero.cta1": "Install CLI",
      "hero.cta2": "See GitHub repo",
      "hero.winBar": "agent-orchestra · Wave 1",
      "hero.winMeta": "0 conflicts · exit 0",
      "hero.sideTitle": "Active waves",
      "hero.w1": "Wave 1 · 3 coders",
      "hero.w1s": "auth, billing, notify",
      "hero.w2": "Stage 1 · Spec check",
      "hero.w2s": "Passed on 3 diffs",
      "hero.w3": "Wave 2 · App wiring",
      "hero.w3s": "Queued · src/app.js",
      "hero.cmd": "/scoreandopensubagents Refactor auth, billing and notifications",
      "hero.step1": "estimate-complexity -> Score 4 (13/18) · recommend-agent-count -> 3 agents",
      "hero.step2": "check-conflicts ownership-plan.json -> 0 write overlaps · 3 briefs validated",
      "hero.act1": "Dispatch Wave 1",
      "hero.act2": "Inspect plan",

      "ws.h2": "Agent Orchestra wave runner",
      "ws.p": "Every task runs through complexity scoring, dynamic agent scaling and exclusive write ownership before a worker edits code.",
      "ws.link": "Inspect the 4 rules",

      "wf.h2": "Adaptive agent scaling formula",
      "wf.p": "Agent count follows min(independent subtasks, budget cap, conflict cap, model limit). Overflow moves into ordered waves without touching shared files.",
      "wf.c1": "interconnected skills in one chain",
      "wf.c2": "operational slash commands",
      "wf.c3": "offline Node.js CLI validators",
      "wf.c4": "role templates for subagent briefs",

      "rules.h2": "Four Agent Orchestra rules.",
      "rules.h2m": "Offline CLI verification.",
      "rules.r1h": "7 offline CLI validators",
      "rules.r1p": "Node.js scripts validate briefs, ownership plans, logs and skill links with zero network calls.",
      "rules.r2h": "Two-stage code review",
      "rules.r2p": "Score 4 and 5 changes pass Stage 1 spec compliance before Stage 2 code quality review.",
      "rules.r3h": "5 pre-flight dispatch gates",
      "rules.r3p": "Subagents start only after specs freeze, caps compute and write ownership clears every file.",
      "rules.r4h": "Agent Orchestra runtime setup",
      "rules.r4p": "One install command wires skills and slash commands into Antigravity, Claude Code and local repos.",

      "sk.h2": "18 skills and 8 slash commands",
      "sk.p": "Every skill owns one phase and points directly to the next step in the graph.",
      "sk.t1": "Plan and score",
      "sk.t2": "Scale and brief",
      "sk.t3": "Dispatch and merge",
      "sk.t4": "Debug and author",
      "sk.tp1": "Clarify ambiguous goals into a written spec, score 6 dimensions from 1 to 5, and decompose into an atomic DAG.",
      "sk.tp2": "Compute safe concurrency from caps, enforce exclusive write ownership, route strong/medium/fast tiers and author role briefs.",
      "sk.tp3": "Launch conflict-free waves, run Stage 1 spec and Stage 2 quality reviews, and merge only with fresh test proof.",
      "sk.tp4": "Diagnose retries, stalls and token spikes from JSON logs, apply the 3-strike ladder and author new verified skills.",
      "sk.link": "Read skill map on GitHub",

      "ex.h2": "4 worked repository examples",
      "ex.p": "Run every CLI validator against the bundled JSON plans, briefs and execution logs right after cloning.",
      "ex.e1n": "01 · Parallel Research",
      "ex.e1d": "Map-reduce evaluation of 4 message queues with 4 researchers and 1 summarizer.",
      "ex.e1v": "4 -> 1 agents",
      "ex.e2n": "02 · Multi-Module Refactor",
      "ex.e2d": "Wave 1 refactors auth, billing and notifications with zero overlap; Wave 2 wires app.js.",
      "ex.e2v": "2 waves · 0 conflicts",
      "ex.e3n": "03 · External API Integration",
      "ex.e3d": "High-risk Score 4 payment webhook build launching 3 agents instead of 8 with two-stage review.",
      "ex.e3v": "Score 4 · 3 agents",
      "ex.e4n": "04 · Dynamic Mid-Flight Scaling",
      "ex.e4d": "Starts with 3 agents, detects 2 retries and 5 legacy services, and scales mid-flight to 8 agents.",
      "ex.e4v": "3 -> 8 agents",
      "ex.link": "Browse examples on GitHub",

      "in.h2": "Install the Agent Orchestra CLI",
      "in.p": "Requires Node.js 18 or newer and your own AI coding runtime. Runs completely offline with zero telemetry or API keys.",
      "in.h1n": "agent-orchestra list",
      "in.h1d": "Print all 18 skills and 8 slash commands",
      "in.h2n": "agent-orchestra doctor",
      "in.h2d": "Check Node version, skill graph and installs",
      "in.h3n": "agent-orchestra init",
      "in.h3d": "Create AGENTS.md and .agent-orchestra.json",
      "in.tabAll": "All runtimes",
      "in.tabAgy": "Antigravity",
      "in.tabClaude": "Claude Code",
      "in.tabProject": "Bootstrap repo",
      "in.copy": "Copy commands",
      "in.copied": "Copied",

      "faq.h2": "Agent Orchestra questions",
      "faq.q1": "Does Agent Orchestra call an LLM API on its own?",
      "faq.a1": "No. All 7 CLI validators run offline in Node.js with zero network calls. You use the skills and slash commands inside Antigravity or Claude Code.",
      "faq.q2": "Why not spawn more agents for harder tasks?",
      "faq.a2": "Adding agents to coupled files creates merge conflicts and wasted tokens. Agent count scales by independent subtasks capped by conflicts, budget and model limits.",
      "faq.q3": "How does dynamic agent scaling handle mid-flight growth?",
      "faq.a3": "Run /scale-agents or the scale CLI script. It recalculates concurrency when 2 or more failures or new subtasks appear and logs every change.",
      "faq.q4": "How are Agent Orchestra scaling caps configured?",
      "faq.a4": "Run agent-orchestra init in any repository to create .agent-orchestra.json with default caps. Explicit CLI flags always override project defaults.",
      "faq.q5": "What counts as verification proof before completion?",
      "faq.a5": "Fresh command output from the current session: exit code 0, passing test counts or a verified diff. A subagent message saying done is rejected without evidence.",

      "close.h2": "Install Agent Orchestra CLI",
      "close.p": "MIT licensed on GitHub. Works with Node.js 18+, Antigravity and Claude Code.",
      "close.cta": "Install CLI",
      "ft.lede": "Interconnected skill chain and offline CLI toolkit for multi-subagent engineering.",
      "ft.c1": "Toolkit",
      "ft.c2": "Architecture",
      "ft.c3": "Resources",
      "ft.c4": "Repository",
      "ft.l_ws": "Workspace",
      "ft.l_wf": "Dynamic scaling",
      "ft.l_ru": "Four core rules",
      "ft.l_sk": "18 skills & 8 commands",
      "ft.l_ex": "Worked examples",
      "ft.l_in": "Install CLI",
      "ft.l_fq": "Questions",
      "ft.l_gh": "GitHub source",
      "ft.l_is": "Issues",
      "ft.l_li": "MIT License",
      "ft.credits": "Product names and logos are trademarks of their owners."
    },
    tr: {
      skip: "İçeriğe geç",
      "nav.workspace": "Çalışma Alanı",
      "nav.workflow": "Ölçekleme",
      "nav.rules": "Kurallar",
      "nav.skills": "Skill'ler",
      "nav.examples": "Örnekler",
      "nav.install": "CLI'yi Kur",
      "nav.langLabel": "Dili İngilizce yap",
      "hero.pill1": "v1.0.0 · MIT Lisansı",
      "hero.pill2": "Node.js 18+ · çevrimdışı CLI",
      "hero.h1": "Çoklu ajan CLI araç takımı",
      "hero.lead": "Görevleri puanlayan, dosya sahipliğini koruyan ve taze test kanıtı isteyen 18 bağlı skill, 8 komut ve 7 çevrimdışı doğrulayıcı.",
      "hero.cta1": "CLI'yi Kur",
      "hero.cta2": "GitHub reposunu gör",
      "hero.winBar": "agent-orchestra · Dalga 1",
      "hero.winMeta": "0 çakışma · çıkış 0",
      "hero.sideTitle": "Aktif dalgalar",
      "hero.w1": "Dalga 1 · 3 kodlayıcı",
      "hero.w1s": "auth, billing, notify",
      "hero.w2": "Aşama 1 · Spec onayı",
      "hero.w2s": "3 diff onaylandı",
      "hero.w3": "Dalga 2 · App bağlama",
      "hero.w3s": "Sırada · src/app.js",
      "hero.cmd": "/scoreandopensubagents auth, billing ve notifications modüllerini refactor et",
      "hero.step1": "estimate-complexity -> Puan 4 (13/18) · recommend-agent-count -> 3 ajan",
      "hero.step2": "check-conflicts ownership-plan.json -> 0 yazma çakışması · 3 brief doğrulandı",
      "hero.act1": "Dalga 1'i Başlat",
      "hero.act2": "Planı incele",

      "ws.h2": "Agent Orchestra dalga yürütücüsü",
      "ws.p": "Her görev, tek bir alt ajan koda dokunmadan önce karmaşıklık puanlaması, dinamik ölçekleme ve dosya sahipliği kontrolünden geçer.",
      "ws.link": "4 temel kuralı incele",

      "wf.h2": "Dinamik ajan ölçekleme formülü",
      "wf.p": "Ajan sayısı min(bağımsız alt görev, bütçe, çakışma, model limiti) formülüyle hesaplanır. Taşan işler ortak dosyaya dokunmadan sıralı dalgalara ayrılır.",
      "wf.c1": "tek zincirde birbirine bağlı skill",
      "wf.c2": "operasyonel slash komutu",
      "wf.c3": "çevrimdışı Node.js CLI doğrulayıcı",
      "wf.c4": "alt ajan brief rol şablonu",

      "rules.h2": "Dört Agent Orchestra kuralı.",
      "rules.h2m": "Çevrimdışı CLI doğrulaması.",
      "rules.r1h": "7 çevrimdışı CLI doğrulayıcı",
      "rules.r1p": "Node.js betikleri brief, dosya sahipliği, log ve skill zincirini ağ çağrısı yapmadan denetler.",
      "rules.r2h": "İki aşamalı kod incelemesi",
      "rules.r2p": "Puan 4 ve 5 değişiklikler önce Aşama 1 spec uyumundan, sonra Aşama 2 kalite incelemesinden geçer.",
      "rules.r3h": "5 dağıtım öncesi kapı kontrolü",
      "rules.r3p": "Alt ajanlar ancak spec sabitlenip tavanlar hesaplandıktan ve dosya çakışmaları sıfırlandıktan sonra başlar.",
      "rules.r4h": "Agent Orchestra ortam kurulumu",
      "rules.r4p": "Tek kurulum komutu skill ve slash komutlarını Antigravity, Claude Code ve yerel repolara ekler.",

      "sk.h2": "18 skill ve 8 slash komutu",
      "sk.p": "Her skill tek bir aşamadan sorumludur ve grafikte bir sonraki adımı doğrudan işaret eder.",
      "sk.t1": "Planla ve puanla",
      "sk.t2": "Ölçekle ve brief yaz",
      "sk.t3": "Başlat ve birleştir",
      "sk.t4": "Hata ayıkla ve yaz",
      "sk.tp1": "Belirsiz hedefleri yazılı speke dönüştür, 6 boyutta 1-5 arası puanla ve atomik bağımlılık grafiğine (DAG) böl.",
      "sk.tp2": "Tavanlara göre güvenli eşzamanlılığı hesapla, münhasır dosya sahipliğini koru, model katmanı seç ve rol brief'i yaz.",
      "sk.tp3": "Çakışmasız dalgaları başlat, Aşama 1 spec ve Aşama 2 kalite incelemesi yap, yalnızca taze test kanıtıyla birleştir.",
      "sk.tp4": "JSON loglarından tekrar deneme, takılma ve token artışlarını bul, 3 kademeli kurtarma uygula ve yeni skill yaz.",
      "sk.link": "GitHub'da skill haritasını oku",

      "ex.h2": "Repoda dört uçtan uca örnek yer alır",
      "ex.p": "Repoyu klonladıktan hemen sonra tüm CLI doğrulayıcılarını hazır JSON planları, brief'ler ve loglarla çalıştırabilirsin.",
      "ex.e1n": "01 · Paralel Araştırma",
      "ex.e1d": "4 mesaj kuyruğunu 4 araştırmacı ve 1 özetleyici ajanla map-reduce düzeninde değerlendirme.",
      "ex.e1v": "4 -> 1 ajan",
      "ex.e2n": "02 · Çok Modüllü Refactor",
      "ex.e2d": "Dalga 1'de auth, billing ve notifications sıfır çakışmayla yenilenir; Dalga 2 app.js'yi bağlar.",
      "ex.e2v": "2 dalga · 0 çakışma",
      "ex.e3n": "03 · Dış API Entegrasyonu",
      "ex.e3d": "Yüksek riskli Puan 4 ödeme webhook işinde 8 yerine 3 ajanla iki aşamalı inceleme örneği.",
      "ex.e3v": "Puan 4 · 3 ajan",
      "ex.e4n": "04 · Canlı Dinamik Ölçekleme",
      "ex.e4d": "3 ajanla başlar, 2 hata ve 5 eski servis keşfedilince iş sırasında 8 ajana ölçeklenir.",
      "ex.e4v": "3 -> 8 ajan",
      "ex.link": "GitHub'da örnekleri incele",

      "in.h2": "Agent Orchestra CLI kurulumu",
      "in.p": "Node.js 18+ ve kendi yapay zekâ kodlama ortamını gerektirir. Telemetri veya API anahtarı olmadan tamamen çevrimdışı çalışır.",
      "in.h1n": "agent-orchestra list",
      "in.h1d": "18 skill ve 8 slash komutunu listeler",
      "in.h2n": "agent-orchestra doctor",
      "in.h2d": "Node sürümü, skill grafiği ve kurulumları denetler",
      "in.h3n": "agent-orchestra init",
      "in.h3d": "AGENTS.md ve .agent-orchestra.json oluşturur",
      "in.tabAll": "Tüm ortamlar",
      "in.tabAgy": "Antigravity",
      "in.tabClaude": "Claude Code",
      "in.tabProject": "Repo kurulumu",
      "in.copy": "Komutları kopyala",
      "in.copied": "Kopyalandı",

      "faq.h2": "Agent Orchestra hakkında sorular",
      "faq.q1": "Agent Orchestra kendi başına LLM API çağrısı yapar mı?",
      "faq.a1": "Hayır. 7 CLI doğrulayıcının tamamı Node.js üzerinde sıfır ağ çağrısıyla çevrimdışı çalışır. Skill ve komutları Antigravity veya Claude Code içinde kullanırsın.",
      "faq.q2": "Zor görevlerde neden daha fazla ajan açmıyoruz?",
      "faq.a2": "Birbirine bağlı dosyalara fazladan ajan vermek birleştirme çakışması ve token israfı üretir. Ajan sayısı çakışma, bütçe ve model limitiyle sınırlı bağımsız alt görev sayısına göre belirlenir.",
      "faq.q3": "Dinamik ajan ölçekleme iş sırasında büyümeyi nasıl yönetir?",
      "faq.a3": "/scale-agents komutunu veya scale CLI betiğini çalıştır. 2 veya daha fazla hata ya da yeni alt görev çıktığında eşzamanlılığı yeniden hesaplayıp gerekçesiyle loglar.",
      "faq.q4": "Agent Orchestra ölçekleme tavanları nasıl ayarlanır?",
      "faq.a4": "Herhangi bir repoda agent-orchestra init çalıştırarak varsayılan tavanları tutan .agent-orchestra.json dosyasını oluşturabilirsin. Açık CLI bayrakları her zaman proje varsayılanlarını ezer.",
      "faq.q5": "Tamamlamadan önce hangi doğrulama kanıtları geçerlidir?",
      "faq.a5": "Mevcut oturumdaki güncel komut çıktısı: çıkış kodu 0, geçen test sayıları veya doğrulanmış diff. Kanıtsız şekilde bitti diyen bir alt ajan çıktısı kabul edilmez.",

      "close.h2": "Çevrimdışı CLI araç takımını kur",
      "close.p": "GitHub'da MIT lisanslı. Node.js 18+, Antigravity ve Claude Code ile çalışır.",
      "close.cta": "CLI'yi Kur",
      "ft.lede": "Çoklu alt ajan sistemleri için birbirine bağlı skill zinciri ve çevrimdışı CLI araç takımı.",
      "ft.c1": "Araç Takımı",
      "ft.c2": "Mimari",
      "ft.c3": "Kaynaklar",
      "ft.c4": "Depo",
      "ft.l_ws": "Çalışma Alanı",
      "ft.l_wf": "Dinamik ölçekleme",
      "ft.l_ru": "Dört temel kural",
      "ft.l_sk": "18 skill ve 8 komut",
      "ft.l_ex": "Uçtan uca örnekler",
      "ft.l_in": "CLI'yi Kur",
      "ft.l_fq": "Sorular",
      "ft.l_gh": "GitHub kaynağı",
      "ft.l_is": "Sorunlar",
      "ft.l_li": "MIT Lisansı",
      "ft.credits": "Ürün adları ve logolar ilgili sahiplerinin ticari markalarıdır."
    }
  };

  let current = "en";
  try {
    const saved = localStorage.getItem("ao-lang");
    if (saved === "tr" || saved === "en") current = saved;
  } catch {}

  const applyLang = (lang) => {
    current = lang === "tr" ? "tr" : "en";
    const table = dict[current];
    document.documentElement.lang = current;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (table[k] !== undefined) el.textContent = table[k];
    });
    const btn = document.getElementById("lang-toggle");
    if (btn) {
      btn.textContent = current === "en" ? "TR" : "EN";
      btn.setAttribute("aria-label", table["nav.langLabel"]);
      btn.setAttribute("data-lang", current);
    }
    try { localStorage.setItem("ao-lang", current); } catch {}
  };

  const installSnippets = {
    all: `# Option 1: Global install (add --allow-remote=all on npm 12+)\nnpm install -g https://github.com/YagizEfeYavuz/agent-orchestra/archive/refs/heads/main.tar.gz\nagent-orchestra install --target all && agent-orchestra doctor\n\n# Option 2: Universal fallback via git clone (works on all npm versions)\ngit clone https://github.com/YagizEfeYavuz/agent-orchestra.git && cd agent-orchestra && npm install && node bin/agent-orchestra.js install --target all`,
    antigravity: `# Global install (add --allow-remote=all on npm 12+) & link Antigravity\nnpm install -g https://github.com/YagizEfeYavuz/agent-orchestra/archive/refs/heads/main.tar.gz\nagent-orchestra install --target antigravity && agent-orchestra doctor\n\n# Fallback via git clone:\ngit clone https://github.com/YagizEfeYavuz/agent-orchestra.git && cd agent-orchestra && npm install && node bin/agent-orchestra.js install --target antigravity`,
    claude: `# Global install (add --allow-remote=all on npm 12+) & link Claude Code\nnpm install -g https://github.com/YagizEfeYavuz/agent-orchestra/archive/refs/heads/main.tar.gz\nagent-orchestra install --target claude && agent-orchestra list\n\n# Fallback via git clone:\ngit clone https://github.com/YagizEfeYavuz/agent-orchestra.git && cd agent-orchestra && npm install && node bin/agent-orchestra.js install --target claude`,
    project: `# Bootstrap AGENTS.md & .agent-orchestra.json in your repo\nagent-orchestra init /path/to/your-project\n\n# Score & check conflicts offline\nnpm run estimate -- examples/01-parallel-research/complexity-input.json\nnpm run check-conflicts -- examples/02-multi-module-refactor/ownership-plan.json`
  };

  const initInteractive = () => {
    const toggle = document.getElementById("lang-toggle");
    if (toggle) {
      toggle.addEventListener("click", () => applyLang(current === "en" ? "tr" : "en"));
    }
    applyLang(current);

    const codeEl = document.getElementById("install-code");
    const tabBtns = document.querySelectorAll("[data-install-tab]");
    tabBtns.forEach((b) => {
      b.addEventListener("click", () => {
        const key = b.getAttribute("data-install-tab");
        if (!installSnippets[key] || !codeEl) return;
        tabBtns.forEach((x) => x.setAttribute("aria-selected", x === b ? "true" : "false"));
        codeEl.textContent = installSnippets[key];
      });
    });

    const copyBtn = document.getElementById("copy-install-btn");
    if (copyBtn && codeEl) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(codeEl.textContent || "");
          copyBtn.textContent = dict[current]["in.copied"];
          setTimeout(() => {
            copyBtn.textContent = dict[current]["in.copy"];
          }, 1800);
        } catch {}
      });
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initInteractive);
  } else {
    initInteractive();
  }
})();
