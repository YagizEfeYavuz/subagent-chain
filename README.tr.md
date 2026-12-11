> **Dil:** [English](README.md) | **Türkçe**

# Subagent Chain

[![CI](https://github.com/YagizEfeYavuz/subagent-chain/actions/workflows/ci.yml/badge.svg)](https://github.com/YagizEfeYavuz/subagent-chain/actions/workflows/ci.yml)
[![npm sürümü](https://img.shields.io/npm/v/subagent-chain.svg)](https://www.npmjs.com/package/subagent-chain)
[![Pages](https://img.shields.io/badge/Docs-GitHub%20Pages-2563eb.svg)](https://yagizefeyavuz.github.io/subagent-chain/)
[![Skills](https://img.shields.io/badge/Skill-19%20Ba%C4%9Fl%C4%B1-7c3aed.svg)](#skill-listesi-19-ba%C4%9Flant%C4%B1l%C4%B1-skill)
[![Commands](https://img.shields.io/badge/Komut-9%20Slash-0f766e.svg)](#operasyonel-komutlar)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js >= 18](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](package.json)

**Çoklu subagent (alt ajan) sistemlerini planlamak, zorluğa ve bağımsız iş sayısına göre dinamik ölçeklemek, yürütmek ve doğrulamak için birbirine bağlı skill zinciri ve çevrimdışı CLI araç takımı.**

<p align="center">
  <a href="https://yagizefeyavuz.github.io/subagent-chain/">
    <img src="docs/share.png" alt="Subagent Chain Dokümantasyon Sitesi" width="840" />
  </a>
</p>

Modüler ajan skill sistemlerinden ilham alan `subagent-chain`, yapay zekâ kodlama ve araştırma ajanlarına disiplinli ve birleştirilebilir bir çalışma rehberi sunar: her biri tek bir işi iyi yapan ve zincirde bir sonrakini işaret eden **19 skill**, **9 operasyonel komut**, **5 rol brief şablonu** ve **8 ağ çağrısız Node.js CLI aracı**.

---

## Canlı Önizlemeler

<table>
  <tr>
    <td align="center" width="50%">
      <strong>Çevrimdışı CLI Doğrulama ve Testler</strong><br/>
      <img src="assets/demo.gif" alt="Subagent Chain CLI Demosu" width="100%" />
    </td>
    <td align="center" width="50%">
      <strong>Paralel Worktree Dalga Akışı</strong><br/>
      <img src="assets/worktree-flow.gif" alt="Subagent Chain Worktree Akışı" width="100%" />
    </td>
  </tr>
</table>

---

## Neden Subagent Chain?

Çoklu ajan iş akışları genelde öngörülebilir hatalarla bozulur: birbirine bağlı görevlere gereğinden fazla ve çakışan ajan başlatmak, belirsiz brief yazmak, kod incelemesini atlamak, bozuk prompt'u sonsuz döngüde yeniden denemek veya bir ajanın "bitti" demesine kanıtsız güvenmek.

`subagent-chain` dört temel kuralı zorunlu kılar:

1. **Zorluğa değil, bağımsız alt görev sayısına göre ölçekle.** Ajan sayısı `min(bağımsız_alt_görevler, bütçe_tavanı, çakışma_tavanı, model_limiti)` formülüyle belirlenir; tavan aşılırsa iş sıralı dalgalara (waves) bölünür.
2. **İş sırasında canlı ölçekleme.** Görev beklenenden zor çıkarsa (`2+` hata veya yeni keşfedilen alt görevler) ya da kolaylaşırsa `/scale-agents` sayıyı yeniden hesaplar ve her değişikliği gerekçesiyle loglar.
3. **Münhasır dosya sahipliği ve iki aşamalı inceleme.** Aynı dalgadaki ajanlar asla aynı dosyaya yazmaz; Puan 4-5 kod değişiklikleri önce 1. Aşama (Spec Uyumu), ardından 2. Aşama (Kod Kalitesi) incelemesinden geçer.
4. **Tamamlamadan önce kanıt.** Bir alt ajanın "done" demesi asla yeterli değildir; her teslimde güncel komut çıktısı, çıkış kodu `0`, test sayıları veya doğrulanmış diff zorunludur.

---

## Akış Şeması

```mermaid
flowchart TD
    A["using-subagent-chain"] --> B["agent-brainstorming"]
    B --> C["task-complexity-scoring (1-5)"]
    C -->|"Puan 1"| D["Tek başına yürüt -> verification-before-completion"]
    C -->|"Puan 2-5"| E["adaptive-agent-scaling"]
    S["/scale-agents (iş sırasında)"] -.-> E
    E --> F["orchestration-patterns / model-routing-and-cost / context-management"]
    E --> G["task-decomposition -> file-ownership-and-conflicts -> worktree-isolation"]
    F --> H["writing-agent-briefs"]
    G --> H
    H --> I["dispatching-parallel-agents"]
    H --> J["subagent-driven-development"]
    I --> K["handoff-protocols"]
    J --> K
    K -->|"Hata mı?"| L["failure-recovery + debugging-agent-systems"]
    L -.-> E
    K -->|"Başarılı"| M["result-merging"]
    M --> N["verification-before-completion"]
```

---

## Kurulum

### Gereksinimler
- Node.js `>= 18.0.0` (ESM, çevrimdışı CLI araçları — ağ çağrısı veya API anahtarı gerekmez).

### Klonlama ve CLI Bağımlılıklarının Kurulumu

```bash
git clone https://github.com/YagizEfeYavuz/subagent-chain.git
cd subagent-chain
npm install
npm test
npm run validate-skills
```

### Claude Code plugin marketplace

```text
/plugin install subagent-chain --marketplace YagizEfeYavuz/subagent-chain
```

### Skill ve Komut Kurulumu (Dünyanın Her Yerinden Tek Komutla)

Herhangi bir bilgisayardan doğrudan npm (veya GitHub) üzerinden kurup AI araçlarına bağlayabilirsiniz:

```bash
# Seçenek A: npm üzerinden kurulum (katı npm 12+ ayarlarında --allow-remote=all ekleyin)
npm install -g subagent-chain
subagent-chain install --target all
subagent-chain doctor

# Seçenek B: Doğrudan GitHub üzerinden (npm 12+ üzerinde --allow-git=all --allow-remote=all gerekir)
# npm install -g YagizEfeYavuz/subagent-chain

# Seçenek C: Yerel klon üzerinden
node bin/subagent-chain.js install --target antigravity   # Antigravity eklentisi (~/.gemini/config/plugins/subagent-chain)
node bin/subagent-chain.js install --target claude        # Claude Code (~/.claude/commands ve ~/.claude/skills)
node bin/subagent-chain.js install --target agents        # Genel ajanlar (~/.agents/skills)
```

### Herhangi Bir Projeyi Başlatma (`init`)

Bir proje köküne `AGENTS.md` ve özelleştirilebilir `.subagent-chain.json` tavan yapılandırmasını otomatik ekleyin:

```bash
subagent-chain init /proje/yolu
```

`recommend-agent-count.js` (`subagent-chain scale`) geçerli dizindeki `.subagent-chain.json` dosyasını (`max_agents`, `max_depth`, `token_budget`, `max_cost`, `model_limit`) otomatik okur; komut satırı bayrakları her zaman proje varsayılanlarını ezer.

Diğer yararlı CLI komutları:
- `subagent-chain list` — 19 skill ve 9 slash komutunu listeler
- `subagent-chain doctor` — Node.js sürümü, skill grafiği ve yerel AI kurulumlarını denetler
- `subagent-chain uninstall --target all` — Kurulu eklenti/komut/skill dosyalarını temizler

---

## Hızlı Başlangıç

1. **Görevi 6 boyutta (1-5 arası) puanlayın:**
   ```bash
   npm run estimate -- examples/01-parallel-research/complexity-input.json
   ```

2. **Önerilen ajan sayısını ve dalga planını hesaplayın:**
   ```bash
   npm run scale -- --score 4 --subtasks 7 --max-agents 8 --conflict-cap 8 --budget-cap 10 --model-limit 10
   # Çıktı: Score 4, 7 independent subtask(s), cap 8 — launching 7 agent(s).
   ```

3. **Çakışmasız dalgaları otomatik planlayın ve dosya çakışmalarını kontrol edin:**
   ```bash
   npm run plan-waves -- examples/02-multi-module-refactor/ownership-plan.json
   npm run check-conflicts -- examples/02-multi-module-refactor/ownership-plan.json
   ```

4. **Alt ajan brief'ini doğrulayın:**
   ```bash
   npm run validate -- examples/02-multi-module-refactor/brief-coder.md
   ```

5. **JSON yürütme loglarını analiz edin veya doğrulanmış çıktıları (kapsam denetimiyle) birleştirin:**
   ```bash
   npm run analyze -- examples/04-dynamic-scaling-3-to-8/agent-logs.json
   npm run merge -- examples/01-parallel-research/results.json
   # Dosya sahipliği planıyla kapsam dışı yazma denetimi:
   # node scripts/merge-results.js <results.json> --plan <ownership-plan.json>
   ```

---

## Skill Listesi (19 Bağlantılı Skill)

| # | Skill | Görevi |
|---|---|---|
| 1 | [using-subagent-chain](skills/using-subagent-chain/SKILL.md) | Tek sayfalık skill haritası ve yönlendirme karar ağacı |
| 2 | [agent-brainstorming](skills/agent-brainstorming/SKILL.md) | Dağıtımdan önce belirsiz hedefleri netleştirir ve yazılı spec çıkarır |
| 3 | [task-complexity-scoring](skills/task-complexity-scoring/SKILL.md) | Görevi 6 boyutta (her biri 0-3) puanlayıp 1-5 arasına normalize eder |
| 4 | [adaptive-agent-scaling](skills/adaptive-agent-scaling/SKILL.md) | Ajan sayısını bağımsız alt görevlere, tavanlara ve canlı sinyallere göre ayarlar |
| 5 | [task-decomposition](skills/task-decomposition/SKILL.md) | Spec'i atomik bağımsız/bağımlı adımlara ve bağımlılık grafiğine (DAG) böler |
| 6 | [writing-agent-briefs](skills/writing-agent-briefs/SKILL.md) | 5 rol şablonuyla (`researcher`, `coder`, `reviewer`, `test-writer`, `summarizer`) kendi kendine yeterli brief yazar |
| 7 | [dispatching-parallel-agents](skills/dispatching-parallel-agents/SKILL.md) | Çakışmasız paralel dalgaları tavanlara uyarak başlatır |
| 8 | [subagent-driven-development](skills/subagent-driven-development/SKILL.md) | Kod geliştirme + zorunlu iki aşamalı inceleme (önce spec uyumu, sonra kod kalitesi) |
| 9 | [file-ownership-and-conflicts](skills/file-ownership-and-conflicts/SKILL.md) | Münhasır dosya yazma sahipliğini uygular ve `conflict_cap` değerini hesaplar |
| 10 | [handoff-protocols](skills/handoff-protocols/SKILL.md) | Ajanlar arası kanıt destekli yapılandırılmış devir teslim formatını tanımlar |
| 11 | [result-merging](skills/result-merging/SKILL.md) | Doğrulanmış çıktıları birleştirir, dosya ve anlam çakışmalarını yakalar |
| 12 | [failure-recovery](skills/failure-recovery/SKILL.md) | 3 aşamalı kurtarma merdiveni (brief düzelt -> görevi böl -> devral/kullanıcıya sor) |
| 13 | [verification-before-completion](skills/verification-before-completion/SKILL.md) | "Bitti" demeden önce güncel komut çıktısı, test veya diff kanıtı zorunlu kılar |
| 14 | [model-routing-and-cost](skills/model-routing-and-cost/SKILL.md) | Model adı yazmadan `strong`, `medium`, `fast` katmanlarına görev yönlendirir |
| 15 | [context-management](skills/context-management/SKILL.md) | Brief bağlamını yalın tutar, büyük çıktıları dosyalarla aktarır |
| 16 | [orchestration-patterns](skills/orchestration-patterns/SKILL.md) | Orchestrator-worker, pipeline, debate/ensemble ve map-reduce kalıplarını seçer |
| 17 | [debugging-agent-systems](skills/debugging-agent-systems/SKILL.md) | Yapılandırılmış JSON logları inceleyerek hata, yeniden deneme ve token darboğazlarını bulur |
| 18 | [writing-skills](skills/writing-skills/SKILL.md) | Skill'siz ve skill'li karşılaştırmalı testle yeni skill geliştirme rehberi |
| 19 | [worktree-isolation](skills/worktree-isolation/SKILL.md) | Eşzamanlı yazıcı ajanları ayrı `git worktree` ve branch'lerde izole eder |

---

## Operasyonel Komutlar

| Komut | Dosya | Açıklama |
|---|---|---|
| `/plan-agents` | [commands/plan-agents.md](commands/plan-agents.md) | Hedefi netleştir, puanla, ölçekle, böl ve dosya çakışmasını kontrol et |
| `/dispatch` | [commands/dispatch.md](commands/dispatch.md) | Ön kontrolleri geçir ve sıradaki dalgayı paralel başlat |
| `/review-agents` | [commands/review-agents.md](commands/review-agents.md) | 1. Aşama (spec) + 2. Aşama (kalite) incelemesi yap ve birleştir |
| `/debug-agents` | [commands/debug-agents.md](commands/debug-agents.md) | JSON yürütme loglarını analiz et ve kurtarma merdivenini uygula |
| `/scale-agents` | [commands/scale-agents.md](commands/scale-agents.md) | Mevcut işin ajan sayısını, dalgalarını ve tavanlarını canlı yeniden değerlendir |
| `/scoreandopensubagents` | [commands/scoreandopensubagents.md](commands/scoreandopensubagents.md) | Tek adımda akış: görevi puanla (1-5), güvenli ajan sayısını hesapla, çakışmaları kontrol et ve subagent'ları başlat |
| `/checkandmerge` | [commands/checkandmerge.md](commands/checkandmerge.md) | Tek adımda birleştirme: kanıt kontrolü, iki aşamalı inceleme, merge ve final doğrulama |
| `/debugandrecover` | [commands/debugandrecover.md](commands/debugandrecover.md) | Tek adımda hata kurtarma: JSON log analizi, anomali tespiti ve 3 aşamalı kurtarma |
| `/isolate-worktrees` | [commands/isolate-worktrees.md](commands/isolate-worktrees.md) | Paralel yazıcı ajanlar için izole `git worktree` alanları oluşturur ve temizler |

---

## Uçtan Uca Örnekler

1. **[01 — Paralel Araştırma (Map-Reduce)](examples/01-parallel-research/README.md):** 4 mesaj kuyruğu teknolojisinin paralel değerlendirilmesi (`4 researcher -> 1 summarizer`).
2. **[02 — Çok Modüllü Kod Değişikliği](examples/02-multi-module-refactor/README.md):** `auth`, `billing` ve `notifications` modüllerinin 1. Dalgada çakışmasız yenilenmesi ve 2. Dalgada `src/app.js` entegrasyonu.
3. **[03 — Harici API Entegrasyonu](examples/03-api-integration/README.md):** Puan 4 riskli ödeme webhook/iade entegrasyonunda zorluğa rağmen 3 bağımsız modül için 3 ajan + iki aşamalı inceleme kullanımı.
4. **[04 — Dinamik Ölçekleme (3 Ajandan 8 Ajana)](examples/04-dynamic-scaling-3-to-8/README.md):** Puan 3 ve 3 ajanla başlayan bir geçiş işinin 2 yeniden deneme ve 5 yeni modül keşfi sonrası `/scale-agents` ile Puan 4 ve 8 ajana ölçeklenmesi.

---

## Katkı Rehberi

Katkılarınız memnuniyetle karşılanır! Pull Request açmadan önce [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) ve `skills/writing-skills/SKILL.md` dosyalarını inceleyin ve şu komutları çalıştırın:

```bash
npm test
npm run validate-skills
```

## Lisans

MIT — ayrıntılar için [LICENSE](LICENSE) dosyasına bakın.

**Antigravity** üzerinde **Google Gemini** desteğiyle geliştirilmiştir.
