(() => {
  const pages = [
    ["index.html", "Accueil"],
    ["arts.html", "Arts"],
    ["musique.html", "Musique"],
    ["galerie.html", "Galerie"],
    ["parcours.html", "Itinéraire"],
    ["traditions.html", "Patrimoine"],
    ["gastronomie.html", "Gastronomie"],
    ["quiz.html", "Quiz"],
    ["espace-visiteurs.html", "Espace visiteurs"]
  ];
  const suggestions = [
    "Quelles musiques découvrir au Maroc ?",
    "Que goûter à Marrakech ?",
    "Comment composer un itinéraire culturel ?"
  ];
  const stopWords = new Set(("alors au aucun aussi autre aux avec avoir bon car ce cela ces ceux chaque chez comme comment dans des du dedans dehors depuis devrait doit donc dos droite début elle elles en encore entre est et eu fait faites fois font force haut hors ici il ils je juste la le les leur lui ma maintenant mais mes mine moins mon mot même ni nommés notre nous ou où par parce pas peut peu plupart pour pourquoi quand que quel quelle quels quelles qui sa sans ses seulement si sien son sont sous soyez sujet sur ta tandis tellement tels tes ton tous tout trop très tu un une vos votre vous y âme être découvrir").split(" "));
  const normalizedStopWords = new Set([...stopWords].map(word => word.normalize("NFD").replace(/[\u0300-\u036f]/g, "")));
  const openKnowledgeEndpoint = "https://fr.wikipedia.org/w/api.php";
  const conversationHistory = [];
  let knowledgeRequestPending = false;
  const conceptAliases = [
    ["musique", "musical", "rythme", "chant", "chanson"],
    ["gastronomie", "cuisine", "recette", "plat", "plats", "manger", "gouter", "specialite", "table"],
    ["artisanat", "artisan", "metier", "savoirfaire"],
    ["vetement", "habit", "tenue", "habillement"],
    ["itineraire", "parcours", "escale", "etape", "voyage", "composer"],
    ["tradition", "patrimoine", "fete", "celebration", "architecture", "riad", "jardin"],
    ["photo", "photographie", "image", "galerie", "favori", "favoris"],
    ["quiz", "question", "reponse", "score", "recommencer"],
    ["compte", "inscription", "connexion", "connecter", "supabase", "motdepasse"]
  ];
  const supplementalKnowledge = [
    ["index.html#explorer", "Marrakech-Safi", "Arts décoratifs, zellige, plâtre sculpté et travail du bois. Les traditions populaires, la musique andalouse et les rythmes gnawa accompagnent les fêtes. La tanjia marrakchie est une spécialité cuite lentement dans une jarre en terre."],
    ["index.html#explorer", "Fès-Meknès", "La céramique, le zellige, la dinanderie et le travail du cuir prolongent les métiers d'art. La musique andalouse et le malhoun font partie des répertoires évoqués. La pastilla fassie associe volaille, amandes, cannelle et sucre glace."],
    ["index.html#explorer", "Souss-Massa", "Tapis, bijoux en argent et objets travaillés racontent les savoir-faire amazighs. L'ahwach réunit chants, tambours et danses collectives. Le tajine de poisson au chermoula évoque les produits du littoral."],
    ["index.html#explorer", "Tanger-Tétouan", "Bois peint, broderies et arts décoratifs portent des influences méditerranéennes. Le malhoun, les répertoires andalous et les chants populaires sont évoqués pour le Nord. La bissara est une soupe de fèves et de pois cassés appréciée dans la région."],
    ["index.html#explorer", "L'Oriental", "Tissages, poterie et parures en argent témoignent des savoir-faire régionaux. Les musiques populaires de l'Est dialoguent avec les traditions voisines. La karantika est une galette à base de farine de pois chiches."],
    ["index.html#explorer", "Le Sahara", "Les chants hassanis mêlent poésie orale et musique, notamment autour du tidinit. La melehfa et la darâa sont des vêtements associés aux cultures sahariennes. La medfouna de Rissani est un pain farci partagé dans le Tafilalet."],
    ["gastronomie.html", "Spécialités régionales", "La carte Rihla évoque la pastilla fassie, le couscous aux sept légumes, les sardines grillées, le tajine aux pruneaux, la medfouna de Rissani, le tajine de poisson, le mechoui, les poissons grillés, la tanjia marrakchie, la bissara et la karantika. Les recettes varient selon les familles et les saisons."],
    ["musique.html", "Artistes à découvrir", "La sélection musicale Rihla cite Nass El Ghiwane, Jil Jilala, Hamid El Kasri, Mahmoud Guinea, Fatima Tabaamrant, Izenzaren, Najat Aatabou, Abdelaziz Stati, Samira Said, Asma Lmnawar, Saad Lamjarred, Douzi, Hatim Ammor, Hoba Hoba Spirit, ElGrandeToto, Dizzy DROS, Muslim, Manal, Oum et Hindi Zahra."],
    ["musique.html", "Styles musicaux", "Rihla présente les répertoires arabo-andalous, gnawa, chaâbi, amazighs et malhoun, ainsi que la pop, la fusion, le rap et le raï. Les catégories sont des repères : les artistes peuvent traverser plusieurs styles."],
    ["quiz.html", "Questions du quiz culturel", "Le quiz Rihla aborde le zellige, le tidinit des chants hassanis, la musique gnawa, le caftan et la place Jemaa el-Fna à Marrakech. Le quiz comporte cinq questions avec une explication après chaque réponse."],
    ["parcours.html", "Parcours culturels", "Le planificateur Rihla propose des escales à Marrakech-Safi, Fès-Meknès, Souss-Massa, Tanger-Tétouan, dans l'Oriental et au Sahara. Les thèmes disponibles sont arts et artisanat, musique et danse, saveurs et hospitalité, architecture et jardins."]
  ];
  const pageSuggestions = {
    "index.html": suggestions,
    "arts.html": ["Quels arts découvrir au Maroc ?", "Qu'est-ce que le malhoun ?", "Où explorer le patrimoine ?"],
    "musique.html": ["Qu'est-ce que la musique gnawa ?", "Quels artistes marocains écouter ?", "Comment enregistrer un favori ?"],
    "galerie.html": ["Comment filtrer les photos ?", "Où voir des images de Fès ?", "Comment fonctionne la galerie ?"],
    "parcours.html": ["Comment créer un itinéraire ?", "Quelles escales choisir au Sahara ?", "Comment suivre ma progression ?"],
    "traditions.html": ["Quelles traditions découvrir à Fès ?", "Comment filtrer par région ?", "Quelles fêtes sont évoquées ?"],
    "gastronomie.html": ["Quel plat découvrir à Marrakech ?", "Quelles spécialités du Nord ?", "Comment utiliser la carte ?"],
    "quiz.html": ["Combien de questions contient le quiz ?", "Que signifie le zellige ?", "Comment recommencer le quiz ?"],
    "espace-visiteurs.html": ["Comment créer un compte ?", "Pourquoi Supabase est-il requis ?", "Comment protéger mon mot de passe ?"]
  };

  const stylesheet = document.createElement("link");
  stylesheet.rel = "stylesheet";
  stylesheet.href = new URL("assistant.css", document.currentScript.src).href;
  document.head.append(stylesheet);

  function initialize() {
    const currentPage = location.pathname.split("/").pop() || "index.html";
    const panel = document.createElement("aside");
    panel.className = "rihla-assistant-panel";
    panel.id = "rihlaAssistantPanel";
    panel.hidden = true;
    panel.setAttribute("aria-label", "Assistant culturel Rihla");

    const head = document.createElement("div");
    head.className = "rihla-assistant-head";
    const heading = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = "Une question sur Rihla ?";
    const subtitle = document.createElement("small");
    subtitle.textContent = "Guide culturel · sources Rihla et Wikipédia";
    heading.append(title, subtitle);
    const close = document.createElement("button");
    close.className = "rihla-assistant-close";
    close.type = "button";
    close.setAttribute("aria-label", "Fermer le guide");
    close.textContent = "×";
    head.append(heading, close);

    const messages = document.createElement("div");
    messages.className = "rihla-assistant-messages";
    messages.setAttribute("aria-live", "polite");
    messages.setAttribute("aria-relevant", "additions text");

    const quickQuestions = document.createElement("div");
    quickQuestions.className = "rihla-assistant-suggestions";
    quickQuestions.setAttribute("aria-label", "Suggestions de questions");

    const form = document.createElement("form");
    form.className = "rihla-assistant-form";
    const input = document.createElement("input");
    input.type = "text";
    input.maxLength = 300;
    input.placeholder = "Posez une question sur le site…";
    input.setAttribute("aria-label", "Votre question");
    input.required = true;
    const send = document.createElement("button");
    send.type = "submit";
    send.setAttribute("aria-label", "Envoyer la question");
    send.textContent = "↑";
    form.append(input, send);
    panel.append(head, messages, quickQuestions, form);

    const toggle = document.createElement("button");
    toggle.className = "rihla-assistant-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", panel.id);
    toggle.innerHTML = '<span aria-hidden="true">✦</span> Demander à Rihla';

    const nudge = document.createElement("div");
    nudge.className = "rihla-assistant-nudge";
    nudge.hidden = true;
    nudge.setAttribute("role", "status");
    const nudgeClose = document.createElement("button");
    nudgeClose.className = "rihla-assistant-nudge-close";
    nudgeClose.type = "button";
    nudgeClose.setAttribute("aria-label", "Masquer la suggestion");
    nudgeClose.textContent = "×";
    const nudgeText = document.createElement("span");
    const nudgeOpen = document.createElement("button");
    nudgeOpen.type = "button";
    nudge.append(nudgeClose, nudgeText, document.createTextNode(" "), nudgeOpen);
    document.body.append(panel, toggle, nudge);

    let passages = [];
    let indexStatus = "loading";
    let pendingExplanation = null;

    function setOpen(open) {
      panel.hidden = !open;
      nudge.hidden = true;
      toggle.setAttribute("aria-expanded", String(open));
      if (open) input.focus();
    }

    function addMessage(text, sender, sources) {
      const message = document.createElement("div");
      message.className = `rihla-assistant-message${sender === "visitor" ? " visitor" : ""}`;
      const copy = document.createElement("span");
      copy.textContent = text;
      message.append(copy);
      if (sources && sources.length) {
        const sourceList = document.createElement("div");
        sourceList.className = "rihla-assistant-sources";
        sources.forEach(source => {
          const link = document.createElement("a");
          link.href = source.href;
          link.textContent = source.label;
          sourceList.append(link);
        });
        message.append(sourceList);
      }
      messages.append(message);
      messages.scrollTop = messages.scrollHeight;
    }

    function askForMoreExplanation() {
      addMessage("Souhaitez-vous une explication supplémentaire ?", "assistant");
      const actions = document.createElement("div");
      actions.className = "rihla-assistant-followup";

      ["Oui", "Non"].forEach(label => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.addEventListener("click", () => {
          actions.remove();
          if (label === "Oui" && pendingExplanation) {
            addMessage(pendingExplanation, "assistant");
          } else {
            addMessage("Très bien. Quelle autre question puis-je traiter ?", "assistant");
          }
          pendingExplanation = null;
        });
        actions.append(button);
      });
      messages.append(actions);
      messages.scrollTop = messages.scrollHeight;
    }

    function getConciseSentence(text) {
      const cleanText = text.replace(/\s+/g, " ").trim();
      const sentenceMatch = cleanText.match(/^.*?[.!?](?:\s|$)/);
      return sentenceMatch ? sentenceMatch[0].trim() : cleanText;
    }

    function getExactOpenAnswer(question, results) {
      const countryMatch = normalize(question).match(/(?:la\s+)?capitale\s+(?:de\s+|du\s+|des\s+)(.+?)(?:\s*\?|$)/);
      if (!countryMatch) return null;
      const country = countryMatch[1].trim();
      for (const result of results) {
        const text = result.text;
        const directPattern = new RegExp(
          `(?:la\\s+)?capitale\\s+(?:de\\s+|du\\s+|des\\s+)${country.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s+(?:est|sera)\\s+(?:actuellement\\s+)?([A-ZÀ-ÖØ-Þ][^.,;]+)`,
          "iu"
        );
        const directMatch = text.match(directPattern);
        if (directMatch) return directMatch[1].trim();

        const countryPattern = new RegExp(
          `(?:pour\\s+)?(?:la\\s+|le\\s+|l['’])?${country.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s+([A-ZÀ-ÖØ-Þ][^.,;]+?)\\s+comme`,
          "iu"
        );
        const countryResult = text.match(countryPattern);
        if (countryResult) return countryResult[1].trim();
      }
      return null;
    }

    function normalize(value) {
      return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    }

    function tokenize(value) {
      return normalize(value).match(/[a-z0-9]{2,}/g)
        ?.map(word => word.length > 4 && word.endsWith("s") ? word.slice(0, -1) : word)
        .filter(word => !normalizedStopWords.has(word) && word !== "maroc") || [];
    }

    function extractPassages(markup, href, label) {
      const parsed = new DOMParser().parseFromString(markup, "text/html");
      const main = parsed.querySelector("main");
      if (!main) return [];
      let sectionTitle = parsed.querySelector("h1")?.textContent.trim() || label;
      const extracted = [];
      main.querySelectorAll("h1, h2, h3, h4, p, li").forEach(element => {
        const text = element.textContent.replace(/\s+/g, " ").trim();
        if (!text) return;
        if (/^H[1-4]$/.test(element.tagName)) {
          sectionTitle = text;
          return;
        }
        if (tokenize(text).length < 4) return;
        const anchor = element.closest("[id]");
        const anchorUrl = new URL(href, location.href);
        if (anchor) anchorUrl.hash = anchor.id;
        extracted.push({
          title: sectionTitle,
          text: text.slice(0, 900),
          href: anchorUrl.href,
          label
        });
      });
      return extracted;
    }

    function rankPassages(question) {
      const terms = [...new Set(tokenize(question))];
      if (!terms.length) return [];
      const groups = [];
      terms.forEach(term => {
        const aliases = conceptAliases.find(group => group.includes(term)) || [term];
        const key = aliases[0];
        if (!groups.some(group => group.key === key)) groups.push({ key, aliases });
      });
      const documentFrequency = new Map(groups.map(group => [group.key, 0]));
      passages.forEach(passage => {
        const present = new Set(passage.tokens);
        groups.forEach(group => {
          if (group.aliases.some(alias => present.has(alias))) {
            documentFrequency.set(group.key, documentFrequency.get(group.key) + 1);
          }
        });
      });
      return passages.map(passage => {
        const present = new Set(passage.tokens);
        const matched = groups.filter(group => group.aliases.some(alias => present.has(alias)));
        const score = matched.reduce((sum, group) => {
          const frequency = documentFrequency.get(group.key) || 0;
          const exactMatch = terms.some(term => group.aliases.includes(term) && present.has(term));
          const titleMatch = group.aliases.some(alias => tokenize(passage.title).includes(alias));
          return sum + Math.log(1 + passages.length / (1 + frequency))
            + (exactMatch ? 3 : 0) + (titleMatch ? 1.5 : 0);
        }, 0);
        return { passage, score, coverage: matched.length / groups.length };
      }).filter(result => result.score > 0 && result.coverage >= 0.5)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);
    }

    function buildOpenSourceQuery(question) {
      const currentContext = conversationHistory.slice(-2).join(" ");
      return normalize(`${currentContext} ${question}`)
        .replace(/[?#{}[\]<>]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 180);
    }

    async function searchOpenKnowledge(question) {
      if (knowledgeRequestPending) return [];
      knowledgeRequestPending = true;
      const params = new URLSearchParams({
        action: "query",
        format: "json",
        origin: "*",
        formatversion: "2",
        prop: "extracts|info",
        exintro: "1",
        explaintext: "1",
        exsentences: "4",
        inprop: "url",
        generator: "search",
        gsrsearch: buildOpenSourceQuery(question),
        gsrlimit: "3"
      });
      try {
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 9000);
        const response = await fetch(`${openKnowledgeEndpoint}?${params}`, { signal: controller.signal });
        window.clearTimeout(timeout);
        if (!response.ok) throw new Error(`Recherche Wikipédia indisponible (${response.status}).`);
        const data = await response.json();
        return (data.query?.pages || [])
          .filter(page => page.title && page.extract)
          .map(page => ({
            title: page.title,
            text: page.extract.replace(/\s+/g, " ").slice(0, 900),
            href: page.fullurl,
            label: "Wikipédia"
          }));
      } catch (error) {
        console.warn("Recherche Wikipédia impossible :", error);
        return [];
      } finally {
        knowledgeRequestPending = false;
      }
    }

    function showTyping() {
      const typing = document.createElement("div");
      typing.className = "rihla-assistant-message rihla-assistant-typing";
      typing.textContent = "Je vérifie les sources ouvertes…";
      typing.setAttribute("role", "status");
      messages.append(typing);
      messages.scrollTop = messages.scrollHeight;
      return typing;
    }

    function handleConversationIntent(question) {
      const value = normalize(question).replace(/[.!?]+$/, "").trim();
      if (/^(bonjour|salut|hello|bonsoir)( tout le monde)?$/.test(value)) {
        return "Bonjour ! Posez-moi une question sur Rihla, le Maroc ou tout autre sujet. Je cherche d'abord dans le site, puis dans les sources ouvertes.";
      }
      if (/^(qui es tu|tu es qui|comment tu t appelles|presente toi)$/.test(value)) {
        return "Je suis l’assistant culturel de Rihla. Je peux expliquer le contenu du site, répondre à des questions générales et citer mes sources ouvertes.";
      }
      if (/^(merci|merci beaucoup|super merci)$/.test(value)) {
        return "Avec plaisir. Vous pouvez poursuivre avec une autre question.";
      }
      return null;
    }

    function answerQuestion(question) {
      if (indexStatus === "loading") {
        addMessage("Je rassemble le contenu des pages Rihla. Réessayez dans un instant.", "assistant");
        return;
      }
      const intentReply = handleConversationIntent(question);
      if (intentReply) {
        addMessage(intentReply, "assistant");
        conversationHistory.push(question);
        return;
      }
      const matches = rankPassages(question);
      const selected = [];
      const seenPages = new Set();
      if (matches.length) {
        const minimumScore = matches[0].score * 0.7;
        for (const match of matches) {
          if (match.score < minimumScore) continue;
          if (seenPages.has(match.passage.label)) continue;
          seenPages.add(match.passage.label);
          selected.push(match.passage);
          if (selected.length === 2) break;
        }
      }

      if (selected.length) {
        const reply = getConciseSentence(selected[0].text);
        pendingExplanation = selected[0].text;
        const sources = [...new Map(selected.map(passage => [
          passage.label,
          { label: `Voir ${passage.label} ↗`, href: passage.href }
        ])).values()];
        addMessage(reply, "assistant", sources);
        askForMoreExplanation();
        conversationHistory.push(question);
        if (conversationHistory.length > 6) conversationHistory.splice(0, conversationHistory.length - 6);
        return;
      }

      const typing = showTyping();
      searchOpenKnowledge(question).then(openResults => {
        typing.remove();
        if (!openResults.length) {
          addMessage("Je n’ai trouvé aucun résultat fiable dans les sources ouvertes accessibles pour cette formulation. Reformulez votre question ou ajoutez un lieu, une période ou des mots-clés précis.", "assistant");
          return;
        }
        const firstResult = openResults[0];
        const exactAnswer = getExactOpenAnswer(question, openResults);
        const reply = exactAnswer
          ? `C’est ${exactAnswer}.`
          : getConciseSentence(firstResult.text);
        pendingExplanation = openResults.map(result => `${result.title} — ${result.text}`).join("\n\n");
        const sources = [...new Map(openResults.map(result => [
          result.title,
          { label: `${result.title} — Wikipédia ↗`, href: result.href }
        ])).values()];
        addMessage(reply, "assistant", sources);
        askForMoreExplanation();
        conversationHistory.push(`${question} ${openResults.map(result => result.title).join(" ")}`);
        if (conversationHistory.length > 6) conversationHistory.splice(0, conversationHistory.length - 6);
      });
    }

    function ask(question) {
      const cleanQuestion = question.trim();
      if (!cleanQuestion) return;
      addMessage(cleanQuestion, "visitor");
      answerQuestion(cleanQuestion);
      input.value = "";
      input.focus();
    }

    function addSuggestion(question) {
      const button = document.createElement("button");
      button.className = "rihla-assistant-suggestion";
      button.type = "button";
      button.textContent = question;
      button.addEventListener("click", () => ask(question));
      quickQuestions.append(button);
    }

    addMessage("Bonjour ! Je peux retrouver des informations publiées dans les pages Rihla et vous indiquer leur source. Choisissez une suggestion ou posez votre question.", "assistant");
    (pageSuggestions[currentPage] || suggestions).forEach(addSuggestion);
    toggle.addEventListener("click", () => setOpen(panel.hidden));
    close.addEventListener("click", () => {
      setOpen(false);
      toggle.focus();
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      ask(input.value);
    });
    nudgeClose.addEventListener("click", () => { nudge.hidden = true; });
    nudgeOpen.addEventListener("click", () => setOpen(true));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !panel.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });

    const currentSuggestion = (pageSuggestions[currentPage] || suggestions)[0];
    nudgeText.textContent = "Besoin d'inspiration ? ";
    nudgeOpen.textContent = `Demandez : « ${currentSuggestion} »`;
    nudgeOpen.addEventListener("click", () => {
      setOpen(true);
      ask(currentSuggestion);
    });

    Promise.allSettled(pages.map(async ([href, label]) => {
      const response = await fetch(href);
      if (!response.ok) throw new Error(`Impossible de charger ${href} (${response.status}).`);
      const markup = href === currentPage ? document.documentElement.outerHTML : await response.text();
      return extractPassages(markup, href, label);
    })).then(results => {
      results.forEach((result, index) => {
        if (result.status === "fulfilled") passages.push(...result.value);
        else if (pages[index][0] === currentPage) {
          passages.push(...extractPassages(document.documentElement.outerHTML, pages[index][0], pages[index][1]));
        }
      });
      supplementalKnowledge.forEach(([href, title, text]) => {
        const label = pages.find(([path]) => path === href.split("#")[0])?.[1] || "Rihla";
        passages.push({ title, text, href: new URL(href, location.href).href, label });
      });
      passages = passages.map(passage => ({ ...passage, tokens: tokenize(`${passage.title} ${passage.text}`) }));
      indexStatus = passages.length ? "ready" : "unavailable";
      if (!passages.length) {
        addMessage("Le contenu n'a pas pu être indexé. Ouvrez Rihla via un serveur web local pour activer la recherche entre les pages.", "assistant");
      }
    });

    try {
      if (!sessionStorage.getItem("rihlaAssistantNudgeSeen")) {
        window.setTimeout(() => {
          if (panel.hidden) nudge.hidden = false;
        }, 3500);
        sessionStorage.setItem("rihlaAssistantNudgeSeen", "true");
      }
    } catch (error) {
      window.setTimeout(() => {
        if (panel.hidden) nudge.hidden = false;
      }, 3500);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initialize, { once: true });
  else initialize();
})();
