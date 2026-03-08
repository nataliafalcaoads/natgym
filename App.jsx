import { useState, useEffect, useRef } from "react";

// ─── SUPABASE ───
const SUPABASE_URL = "https://kbpenymjlfqkjwdgapax.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImticGVueW1qbGZxa2p3ZGdhcGF4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI5OTExMDgsImV4cCI6MjA4ODU2NzEwOH0.QKEVmg8UcG3eW9Xk2xcAIjnxOyNONNdnVgW5oYqUvwg";

async function sbFetch(path, options = {}) {
  const res = await fetch(`${SUPABASE_URL}${path}`, {
    ...options,
    headers: {
      "apikey": SUPABASE_ANON_KEY,
      "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
      "Prefer": "return=representation",
      ...(options.headers || {}),
    },
  });
  if (!res.ok) throw new Error(await res.text());
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

async function getOrCreateUserId() {
  let uid = localStorage.getItem("natgym_uid");
  if (uid) return uid;
  // Sign up anonymously via Supabase Auth
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
      method: "POST",
      headers: { "apikey": SUPABASE_ANON_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ email: `anon_${Date.now()}@natgym.app`, password: crypto.randomUUID() }),
    });
    const d = await res.json();
    uid = d?.user?.id || crypto.randomUUID();
  } catch { uid = crypto.randomUUID(); }
  localStorage.setItem("natgym_uid", uid);
  return uid;
}

async function loadSessions(userId) {
  try {
    const rows = await sbFetch(`/rest/v1/sessions?user_id=eq.${userId}&order=created_at.desc`);
    const data = {};
    (rows || []).forEach(r => { data[r.session_key] = r.session_data; });
    return data;
  } catch { return {}; }
}

async function saveSession(userId, key, sessionData) {
  try {
    await sbFetch("/rest/v1/sessions", {
      method: "POST",
      headers: { "Prefer": "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify({ user_id: userId, session_key: key, session_data: sessionData }),
    });
  } catch(e) { console.error("save error", e); }
}

async function deleteSession(userId, key) {
  try {
    await sbFetch(`/rest/v1/sessions?user_id=eq.${userId}&session_key=eq.${key}`, {
      method: "DELETE",
    });
  } catch(e) { console.error("delete error", e); }
}


const WORKOUTS_DATA = {
  A: {
    label: "Treino A", day: "SEG", color: "#A855F7", focus: "Quadríceps + Isquio + Panturrilha",
    exercises: [
      { id:"A1", name:"Extensora", equipment:"Cadeira Extensora", sets:[{reps:"15",label:"aquec."},{reps:"10-12",label:"falha"},{reps:"10-12",label:"falha"},{reps:"10-12",label:"falha"}], rest:[80,120], pyramid:true, tips:["1ª série leve (aquecimento): 15 reps controladas, sem peso","Séries 2-4: aumente a carga e vá até a falha muscular em 10-12 reps","Sente completamente no banco, lombar apoiada, sem compensar com o quadril","Na subida: expire e contraia o quadríceps no topo por 1 segundo","Na descida: controle o movimento — não deixe cair","Não trave o joelho no final da extensão — mantenha leve tensão"], video:"YyvSfVjQeL0" },
      { id:"A2", name:"Agachamento no Smith", equipment:"Smith Machine", sets:[{reps:"10-12",label:"falha"},{reps:"10-12",label:"falha"},{reps:"10-12",label:"falha"}], rest:[80,120], pyramid:true, tips:["Posicione os pés na largura dos ombros, levemente abertos","Barra apoiada no trapézio (não no pescoço)","Desça até o paralelo ou abaixo — quanto mais fundo, mais glúteo","Joelhos acompanham a direção dos pés durante todo o movimento","Suba expirando, mantendo o peito alto e o core contraído","Pirâmide: comece mais leve, aumente a carga a cada série"], video:"UpNBqfJNLyc" },
      { id:"A3", name:"Leg 45 Unilateral", equipment:"Leg Press 45°", sets:[{reps:"10-12",label:""},{reps:"10-12",label:""},{reps:"10-12",label:""}], rest:[80,120], pyramid:true, tips:["Faça uma perna de cada vez para corrigir desequilíbrios","Pé posicionado no centro da plataforma para equilíbrio","Desça controlado até ~90° no joelho — sem bater a plataforma","Empurre pelo calcanhar para maior ativação do glúteo","Não trave o joelho no topo — mantenha tensão constante","Costas sempre apoiadas no encosto durante o movimento"], video:"IZxyjW7MPJQ" },
      { id:"A4", name:"Mesa Flexora", equipment:"Mesa Flexora", sets:[{reps:"10-12",label:"falha"},{reps:"10-12",label:"falha"},{reps:"10-12",label:"falha"}], rest:[80,120], pyramid:true, tips:["Deite de bruços, quadril colado ao banco sem compensação","Ajuste o rolo de apoio logo acima do calcanhar","Puxe os calcanhares em direção ao glúteo, controlando a subida","Segure 1 segundo no topo com contração máxima do isquiotibial","Desça lentamente (fase excêntrica) — não deixe cair","Evite levantar o quadril do banco durante o movimento"], video:"1Tq3QdYUuHs" },
      { id:"A5", name:"RDL", equipment:"Barra ou Halteres", sets:[{reps:"10-12",label:"falha"},{reps:"10-12",label:"falha"},{reps:"10-12",label:"falha"}], rest:[80,120], pyramid:true, tips:["Pés na largura dos quadris, barra ou halteres na frente das coxas","Incline o tronco para frente empurrando o quadril para trás","Mantenha as costas neutras — não arredonde a lombar","Sinta o alongamento dos isquiotibiais na descida","Suba contraindo o glúteo e os isquios, expire no esforço","Desça até sentir tensão nos isquios — não além do que sua flexibilidade permite"], video:"JCXUYuzwNrM" },
      { id:"A6", name:"Panturrilha", equipment:"Máquina de Panturrilha", sets:[{reps:"15-20",label:"falha"},{reps:"15-20",label:"falha"},{reps:"15-20",label:"falha"},{reps:"15-20",label:"falha"},{reps:"15-20",label:"falha"},{reps:"15-20",label:"falha"}], rest:[40,60], pyramid:false, tips:["Use o step ou degrau para amplitude total do movimento","Desça bem os calcanhares para alongar a panturrilha (fase excêntrica)","Suba na ponta dos pés o mais alto possível, segure 1 segundo","Ritmo lento: 2s subindo, 1s no topo, 2s descendo","Mantenha o core contraído e não curve o joelho","6 séries com pouco descanso para máximo estímulo"], video:"gwLzBJYoWlQ" },
    ],
  },
  B: {
    label: "Treino B", day: "TER", color: "#5B8AF0", focus: "Costas + Glúteo",
    exercises: [
      { id:"B1", name:"Puxada Aberta", equipment:"Polia Alta — Pegada Aberta", sets:[{reps:"15-20",label:"aquec."},{reps:"falha",label:"falha"},{reps:"falha",label:"falha"},{reps:"falha",label:"falha"}], rest:[80,120], pyramid:true, tips:["Pegada pronada (palmas para frente), mais larga que os ombros","Sente com coxas travadas sob os apoios, peito ligeiramente inclinado para trás","Puxe a barra até a altura do queixo, cotovelos apontando para baixo e para fora","Concentre-se em puxar com as costas — não com os braços","Controle a subida da barra, não deixe os braços esticarem bruscamente","1ª série leve de aquecimento antes de ir para a falha"], video:"CAwf7n6Tusg" },
      { id:"B2", name:"Puxada Barra V", equipment:"Polia Alta + Barra V", sets:[{reps:"6-8",label:""},{reps:"6-8",label:""},{reps:"falha",label:"falha"},{reps:"falha",label:"falha"},{reps:"falha",label:"falha"}], rest:[80,120], pyramid:true, tips:["Barra V = pegada neutra (palmas uma para a outra), cotovelos mais fechados","Puxe até o peito superior, cotovelos na linha do corpo","Ativação maior do latíssimo do dorso com essa pegada fechada","Primeiras 2 séries com carga moderada (6-8 reps), depois vá à falha","Não balance o tronco para ajudar — movimento limpo e controlado","Retorne controlando a subida para manter tensão nas costas"], video:"U4s4mEQ5VOU" },
      { id:"B3", name:"Remada Fechada", equipment:"Polia Baixa", sets:[{reps:"10-12",label:"falha"},{reps:"10-12",label:"falha"},{reps:"10-12",label:"falha"}], rest:[80,120], pyramid:true, tips:["Sente ereto, pés apoiados na plataforma, joelhos levemente dobrados","Agarre a barra V com as duas mãos, braços estendidos na posição inicial","Puxe a barra até o abdômen, cotovelos passando pela lateral do corpo","Contraia as escápulas no final do movimento por 1 segundo","Retorne controlando a extensão — não projete o tronco para frente","Core contraído durante todo o movimento"], video:"GZbfZ033f74" },
      { id:"B4", name:"Abdutora 45°/90°/110°", equipment:"Cadeira Abdutora", sets:[{reps:"10-12",label:"45°"},{reps:"10-12",label:"45°"},{reps:"10-12",label:"90°"},{reps:"10-12",label:"90°"},{reps:"10-12",label:"110°"},{reps:"10-12",label:"110°"}], rest:[80,120], pyramid:false, tips:["Faça nas 3 posições: 45°, 90° e 110° (encosto inclinado)","Cada posição ativa fibras diferentes do glúteo médio","Separe as pernas contra a resistência de forma controlada","Segure 1 segundo na abertura máxima, contraia o glúteo","Retorne lentamente sem deixar os joelhos baterem","2 séries em cada ângulo — total de 6 séries"], video:"kDqklk1ZESo" },
      { id:"B5", name:"Elevação Pélvica", equipment:"Banco + Barra", sets:[{reps:"6-8",label:""},{reps:"6-8",label:""},{reps:"falha",label:"falha"},{reps:"falha",label:"falha"}], rest:[80,120], pyramid:true, tips:["Apoie a parte superior das costas (omoplatas) no banco","Pés apoiados no chão na largura dos quadris, joelhos a 90°","Barra posicionada sobre o quadril com proteção (almofada)","Suba o quadril até formar linha reta com o tronco e coxas","Contraia o glúteo no topo por 1-2 segundos","Desça controlado sem encostar o quadril no chão entre as reps"], video:"SEdqd1n0cvg" },
      { id:"B6", name:"Extensão no Cabo", equipment:"Polia Alta", sets:[{reps:"12-15",label:""},{reps:"12-15",label:""},{reps:"12-15",label:""}], rest:[80,120], pyramid:false, tips:["Fique em pé em frente à polia alta, cotovelos fixos ao lado do corpo","Puxe a corda ou barra para baixo até os braços ficarem estendidos","Contraia o tríceps no final — não curve os pulsos","Cotovelos não devem se mover — são o pivô do movimento","Controle a volta da corda para cima — fase excêntrica é importante","Evite usar o peso do corpo para ajudar — mantenha postura ereta"], video:"AV5PmtBMSfA" },
    ],
  },
  C: {
    label: "Treino C", day: "QUA", color: "#F0A500", focus: "Pernas Full",
    exercises: [
      { id:"C1", name:"Agachamento Livre", equipment:"Barra Livre", sets:[{reps:"15",label:"aquec."},{reps:"6-8",label:""},{reps:"6-8",label:""},{reps:"falha",label:"falha"},{reps:"falha",label:"falha"}], rest:[80,120], pyramid:true, tips:["Barra no trapézio, pés na largura dos ombros ou levemente mais abertos","Desça abaixo do paralelo — maior recrutamento de glúteo e posterior","Mantenha o peito alto e a lombar neutra durante toda a descida","Empurre o chão com os calcanhares para subir, expire no esforço","Joelhos sempre alinhados com os pés — não deixe colar para dentro","Use a pirâmide: aquecimento leve, depois cargas progressivas"], video:"ultm-qdh0Vm" },
      { id:"C2", name:"Cadeira Extensora", equipment:"Cadeira Extensora", sets:[{reps:"15",label:"aquec."},{reps:"10-12",label:""},{reps:"10-12",label:""},{reps:"10-12",label:""}], rest:[80,120], pyramid:true, tips:["Mesmo padrão da Extensora do Treino A","Foco em sentir o quadríceps — se sentir no joelho, reduza a carga","Variação de posição dos pés muda o foco: pés neutros = vasto lateral","Controle sempre a descida — a fase excêntrica é tão importante quanto a subida","Não trave o joelho no topo — 1 segundo de contração e retorna"], video:"YyvSfVjQeL0" },
      { id:"C3", name:"Leg 45", equipment:"Leg Press 45°", sets:[{reps:"10-12",label:""},{reps:"10-12",label:""},{reps:"10-12",label:""}], rest:[80,120], pyramid:true, tips:["Pés no centro da plataforma, na largura dos ombros","Desça controlado até ~90° sem tirar as costas do encosto","Empurre de forma uniforme pelos dois pés","Não trave os joelhos no topo — mantenha pressão constante na plataforma","Respire: inspire descendo, expire empurrando","Posição dos pés mais alta = mais glúteo; mais baixa = mais quadríceps"], video:"IZxyjW7MPJQ" },
      { id:"C4", name:"Búlgaro", equipment:"Halteres + Banco", sets:[{reps:"10-12",label:""},{reps:"10-12",label:""},{reps:"10-12",label:""}], rest:[80,120], pyramid:true, tips:["Pé traseiro apoiado no banco, pé da frente à sua frente","Tronco levemente inclinado para frente para maior ativação do glúteo","Desça até a coxa da frente ficar paralela ao chão","Joelho da frente não ultrapassa muito a ponta do pé","Mantenha o equilíbrio — pode segurar um suporte leve","Halteres nas mãos ao lado do corpo ou apoiados nos ombros"], video:"2C-uNgKwPLE" },
      { id:"C5", name:"Cadeira Flexora", equipment:"Cadeira Flexora", sets:[{reps:"10-12",label:""},{reps:"10-12",label:""},{reps:"10-12",label:""},{reps:"10-12",label:""}], rest:[80,120], pyramid:true, tips:["Sente com os joelhos a 90°, pés flexionados","Puxe os joelhos em direção ao glúteo controlando o movimento","Segure 1 segundo no ponto de maior contração","Desça lentamente (2-3 segundos) para maximizar o trabalho excêntrico","Mantenha o tronco ereto — não se incline para frente para ajudar","4 séries para maior volume nos isquiotibiais"], video:"ELOCsoDSmrg" },
      { id:"C6", name:"Mesa Flexora", equipment:"Mesa Flexora", sets:[{reps:"12-15",label:""},{reps:"12-15",label:""},{reps:"12-15",label:""}], rest:[80,120], pyramid:false, tips:["Mesma técnica da Mesa Flexora do Treino A","Como segunda série de isquiotibiais no dia, mantenha foco na qualidade","Reduza a carga se necessário para manter boa execução","3 séries de 12-15 com cadência controlada (não apressada)"], video:"1Tq3QdYUuHs" },
    ],
  },
  D: {
    label: "Treino D", day: "SEX", color: "#9B59B6", focus: "Ombro + Glúteo",
    exercises: [
      { id:"D1", name:"Desenvolvimento no Smith", equipment:"Smith Machine", sets:[{reps:"20",label:"aquec."},{reps:"5",label:""},{reps:"5",label:""},{reps:"8-10",label:"falha"},{reps:"8-10",label:"falha"},{reps:"8-10",label:"falha"}], rest:[80,120], pyramid:true, tips:["1ª série muito leve (20 reps) para aquecimento dos ombros","2 séries intermediárias de 5 reps (carga que falha em ~12)","3 séries finais de 8-10 até a falha com boa carga","Cotovelos levemente à frente do corpo — não completamente abertos","Desça até os cotovelos ficarem em 90° ou levemente abaixo","Core contraído, sem arquear a lombar durante o press"], video:"DIWQR0Fq6aw" },
      { id:"D2", name:"Elevação Lateral Cabo", equipment:"Polia (unilateral)", sets:[{reps:"falha",label:"dir."},{reps:"falha",label:"esq."},{reps:"falha",label:"dir."},{reps:"falha",label:"esq."},{reps:"falha",label:"dir."},{reps:"falha",label:"esq."},{reps:"falha",label:"dir."},{reps:"falha",label:"esq."}], rest:[80,120], pyramid:false, tips:["Faça um braço de cada vez (unilateral) para maior amplitude","Segure o cabo com a mão oposta ao lado da polia (cruzado)","Cotovelo levemente flexionado, eleve o braço até a altura do ombro","Controle a descida — não deixe o cabo puxar o braço de volta","4 séries por braço = 8 séries totais, alternando os lados","Foco em sentir a contração no deltoide médio"], video:"GQPAiD7PRXQ" },
      { id:"D3", name:"Elevação Frontal", equipment:"Halteres ou Barra", sets:[{reps:"10-12",label:""},{reps:"10-12",label:""},{reps:"10-12",label:""}], rest:[80,120], pyramid:true, tips:["Pegue os halteres com as palmas viradas para baixo","Eleve os braços à frente do corpo até a altura dos ombros","Cotovelos levemente flexionados durante todo o movimento","Controle a descida — não balance para ganhar impulso","Mantenha o tronco estável, sem inclinar para trás","3 séries focando na contração do deltoide anterior"], video:"gkaDiiSMuSY" },
      { id:"D4", name:"Crucifixo Inverso", equipment:"Máquina ou Halteres", sets:[{reps:"10-12",label:""},{reps:"10-12",label:""},{reps:"10-12",label:""}], rest:[80,120], pyramid:true, tips:["Incline o tronco para frente ~45° ou use a máquina de crucifixo inverso","Cotovelos levemente fletidos, abra os braços lateralmente","Puxe com o deltoide posterior — não com os bíceps ou trapézio","Contraia as escápulas no final do movimento","Controle a descida para manter tensão no músculo","Ótimo para postura e equilíbrio entre deltoide anterior e posterior"], video:"Ejjr-kLnWuA" },
      { id:"D5", name:"Cadeira Adutora", equipment:"Cadeira Adutora", sets:[{reps:"12-15",label:""},{reps:"12-15",label:""},{reps:"12-15",label:""}], rest:[80,120], pyramid:false, tips:["Ajuste o encosto conforme necessidade (45°, 90° ou 110°)","Feche as pernas de forma controlada contra a resistência","Segure 1 segundo na posição fechada — contração máxima do adutor","Retorne abrindo lentamente — não deixe a máquina empurrar","Respire de forma constante, sem prender o ar","Mantém o equilíbrio muscular junto com a abdutora"], video:"kDqklk1ZESo" },
      { id:"D6", name:"Abdução Glúteo Cabo", equipment:"Polia Baixa", sets:[{reps:"12-15",label:""},{reps:"12-15",label:""},{reps:"12-15",label:""},{reps:"12-15",label:""}], rest:[80,120], pyramid:false, tips:["Prenda o tornozelo no cabo baixo, fique de lado para a polia","Abduz a perna (abre lateralmente) com o glúteo médio","Controle a amplitude — não balance o quadril para ajudar","Segure 1 segundo no topo com squeeze do glúteo","4 séries de 12-15 por perna","Mantenha o tronco firme segurando um apoio se necessário"], video:"KwBSKCOOuWQ" },
      { id:"D7", name:"Elevação Pélvica", equipment:"Banco + Barra", sets:[{reps:"6-8",label:""},{reps:"6-8",label:""},{reps:"falha",label:"falha"},{reps:"falha",label:"falha"}], rest:[80,120], pyramid:true, tips:["Mesma técnica da Elevação Pélvica do Treino B","Segunda série de glúteo no dia — pode reduzir levemente a carga","Foque na qualidade da contração no topo","2 séries progressivas + 2 até a falha"], video:"SEdqd1n0cvg" },
      { id:"D8", name:"Coice no Cabo", equipment:"Polia Baixa", sets:[{reps:"6-8",label:""},{reps:"6-8",label:""},{reps:"6-8",label:""},{reps:"6-8",label:""}], rest:[80,120], pyramid:false, tips:["Prenda o tornozelo no cabo baixo, fique de frente para a polia","Estenda a perna para trás e para cima, contraindo o glúteo","Não curve a lombar para compensar — mantenha o core contraído","Controle a descida da perna — fase excêntrica é importante","4 séries de 6-8 reps com carga que permita boa execução","Apoie uma mão em algo firme para equilíbrio"], video:"KwBSKCOOuWQ" },
    ],
  },
  E: {
    label: "Treino E", day: "SÁB", color: "#27AE60", focus: "Full Body",
    exercises: [
      { id:"E1", name:"Supino Inclinado", equipment:"Banco Inclinado + Barra", sets:[{reps:"15",label:"aquec."},{reps:"10-12",label:""},{reps:"10-12",label:""},{reps:"10-12",label:""}], rest:[80,120], pyramid:true, tips:["Banco a ~30-45°, pegada levemente mais larga que os ombros","Cotovelos a 45° do corpo — não completamente abertos (protege os ombros)","Desça a barra até tocar levemente o peitoral superior","Empurre de forma explosiva na subida, expire no esforço","Mantenha os pés no chão e o core contraído","1ª série de aquecimento leve antes das séries de trabalho"], video:"8iPEnn-ltC8" },
      { id:"E2", name:"Puxada Alta", equipment:"Polia Alta", sets:[{reps:"15",label:"aquec."},{reps:"10-12",label:""},{reps:"10-12",label:""},{reps:"10-12",label:""}], rest:[80,120], pyramid:true, tips:["Pegada aberta, cotovelos puxam para baixo e para fora","Incline levemente o tronco para trás para melhor ativação do latíssimo","Puxe até o queixo, sentindo as costas trabalharem — não os braços","Retorne controlando a extensão dos braços","1 série de aquecimento + 3 de trabalho","Melhora a postura e compensa o trabalho anterior de peito"], video:"CAwf7n6Tusg" },
      { id:"E3", name:"Remada Curvada", equipment:"Barra Livre", sets:[{reps:"10-12",label:""},{reps:"10-12",label:""},{reps:"10-12",label:""}], rest:[80,120], pyramid:true, tips:["Tronco inclinado a ~45°, barra ou halteres pendendo","Puxe em direção ao umbigo (não ao peito) para focar no médio das costas","Cotovelos colados ao corpo durante todo o movimento","Contraia as escápulas no final — sinta as costas trabalhando","Retorne com controle — não jogue o peso para baixo","Evite balançar o tronco para ganhar impulso"], video:"GZbfZ033f74" },
      { id:"E4", name:"Agachamento Profundo", equipment:"Barra Livre", sets:[{reps:"15",label:"aquec."},{reps:"10-12",label:""},{reps:"10-12",label:""},{reps:"10-12",label:""}], rest:[80,120], pyramid:true, tips:["Barra livre = maior ativação muscular e equilíbrio","Desça abaixo do paralelo — amplitude completa para glúteo e quad","Pés levemente abertos, joelhos acompanhando a direção dos dedos","Mantenha o peito alto e a lombar neutra","Expire na fase concêntrica (subida), inspire descendo","Aquecimento obrigatório antes de carregar peso"], video:"ultm-qdh0Vm" },
      { id:"E5", name:"Terra Sumô", equipment:"Barra Livre", sets:[{reps:"10-12",label:""},{reps:"10-12",label:""},{reps:"10-12",label:""}], rest:[80,120], pyramid:true, tips:["Pés bem afastados, pontas viradas para fora (~45°)","Agache mantendo o tronco mais ereto que no terra convencional","Barra desce próxima ao corpo, joelhos afastados seguindo os pés","Empurre o chão para cima com os dois pés para subir","Ativa mais glúteo, adutor e quadríceps que o terra convencional","Core rígido durante todo o movimento — respire antes de iniciar"], video:"ySFbHXSEO4w" },
      { id:"E6", name:"Stiff", equipment:"Barra ou Halteres", sets:[{reps:"10-12",label:""},{reps:"10-12",label:""},{reps:"10-12",label:""}], rest:[80,120], pyramid:false, tips:["Mesma técnica do RDL do Treino A","Como segundo exercício de posterior no dia, priorize a técnica","Sinta o alongamento dos isquiotibiais na descida","Não arredonde a lombar em nenhum momento","3 séries com boa execução — qualidade acima de carga"], video:"JCXUYuzwNrM" },
      { id:"E7", name:"Panturrilha no Smith", equipment:"Smith Machine", sets:[{reps:"12-15",label:""},{reps:"12-15",label:""},{reps:"12-15",label:""},{reps:"12-15",label:""},{reps:"12-15",label:""},{reps:"12-15",label:""}], rest:[40,60], pyramid:false, tips:["Smith Machine permite maior estabilidade para focar na panturrilha","Barra nos ombros, pés na borda do step ou plataforma","Amplitude total: calcanhar abaixo do nível da plataforma na descida","Suba o mais alto possível, 1 segundo de contração no topo","Cadência lenta: 2s subindo, 1s topo, 2s descendo","6 séries com pouco descanso para máximo estímulo metabólico"], video:"gwLzBJYoWlQ" },
      { id:"E8", name:"Abs no Cabo", equipment:"Polia Alta", sets:[{reps:"12-15",label:""},{reps:"12-15",label:""},{reps:"12-15",label:""},{reps:"12-15",label:""},{reps:"12-15",label:""},{reps:"12-15",label:""}], rest:[40,60], pyramid:false, tips:["Ajoelhe-se de frente para a polia alta, corda presa acima da cabeça","Segure a corda ao lado da cabeça, cotovelos dobrados","Flexione o tronco para baixo contraindo os abdominais","Não puxe com os braços — o movimento vem da contração abdominal","Segure 1 segundo na posição contraída, retorne controlado","6 séries com foco total na contração do reto abdominal"], video:"AV5PmtBMSfA" },
    ],
  },
};

const PRINCIPLES = [
  {icon:"🔥",title:"Aquecimento",text:"Faça 2-3 séries com carga leve antes de cada exercício. 10-15 reps com foco no pump. Após o 1º exercício não precisa mais aquecer (exceto novo músculo)."},
  {icon:"📐",title:"Pirâmide",text:"Todas as séries devem subir a carga gradativamente e diminuir as repetições."},
  {icon:"💀",title:"Falha",text:"Tente sempre completar toda a série prescrita. Se falhar antes da última série, reduza a carga."},
  {icon:"⏱",title:"Descanso",text:"15-20+ reps = 40-60s | 12-15 reps = 60-90s | 8-12 reps = 90-120s | menos de 8 reps = 120-150s. Perna: até 2 min."},
  {icon:"🎯",title:"Velocidade",text:"Execute em velocidade que sinta o músculo. Mantenha conexão muscular e execução perfeita."},
  {icon:"🧘",title:"Alongamento",text:"Alongue levemente durante aquecimento se sentir limitação. Só para 'soltar', não relaxar."},
  {icon:"📊",title:"Escala 0-11",text:"1ª série: 7-8 | 2ª série: 8-9 | 3ª+ série: 9-11. Ajuste a carga para atingir esse grau dentro das reps prescritas."},
  {icon:"📝",title:"Anote Tudo",text:"SEMPRE anote as cargas usadas. Controle de progressão é fundamental para evolução."},
  {icon:"🫁",title:"Vacuum Diário",text:"Todo dia de manhã em jejum: 10 séries segurando 30 segundos a barriga puxada para dentro. Progrida ao longo das semanas."},
];

const STORAGE_KEY = "treino_nati_v3";
function loadData(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}")}catch{return{}}}
function saveData(d){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(d))}catch{}}

export default function TreinoNatiApp() {
  const [view, setView] = useState("schedule");
  const [tab, setTab] = useState("home");
  const [activeWorkout, setActiveWorkout] = useState(null);
  const [data, setData] = useState({});
  const [userId, setUserId] = useState(null);
  const [syncing, setSyncing] = useState(true);

  // Init: get user ID and load sessions from Supabase
  useEffect(() => {
    (async () => {
      setSyncing(true);
      const uid = await getOrCreateUserId();
      setUserId(uid);
      // Load from Supabase, fallback to localStorage
      const cloudData = await loadSessions(uid);
      if (Object.keys(cloudData).length > 0) {
        setData(cloudData);
        // Also mirror to localStorage as cache
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cloudData)); } catch {}
      } else {
        // No cloud data — load from localStorage (migration)
        const local = loadData();
        setData(local);
        // Push local sessions to cloud
        for (const [k, v] of Object.entries(local)) {
          if (k.startsWith("session_")) await saveSession(uid, k, v);
        }
      }
      setSyncing(false);
    })();
  }, []);

  const updateData = async (newData) => {
    setData(newData);
    // Save to localStorage as cache
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(newData)); } catch {}
  };

  // Called when a new session is saved
  const saveSessionCloud = async (key, sessionData) => {
    if (userId) await saveSession(userId, key, sessionData);
  };

  // Called when a session is deleted
  const deleteSessionCloud = async (key) => {
    const newData = { ...data };
    delete newData[key];
    setData(newData);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(newData)); } catch {}
    if (userId) await deleteSession(userId, key);
  };

  const isFullscreen = view === "workout" || view === "principles" || view === "preview";

  const openPreview = (k) => { setActiveWorkout(k); setView("preview"); };
  const startWorkout = () => setView("workout");
  const backToSchedule = () => { setView("schedule"); setTab("home"); };

  return (
    <div style={{fontFamily:"'Outfit',sans-serif",background:"#0C0C14",minHeight:"100dvh",color:"#F2F0FA",maxWidth:430,margin:"0 auto",position:"relative"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
        html,body{background:#0C0C14;-webkit-text-size-adjust:100%}
        ::-webkit-scrollbar{width:0;height:0}
        input,textarea{outline:none;border:none;font-family:inherit;color:#F2F0FA;background:none;font-size:16px}
        button{cursor:pointer;border:none;background:none;font-family:inherit;color:inherit;touch-action:manipulation}
        @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes scaleIn{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:scale(1)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        .fadeUp{animation:fadeUp .35s ease forwards}
        .scaleIn{animation:scaleIn .3s ease forwards}
        @supports(padding:max(0px)){
          .st{padding-top:max(52px,calc(44px + env(safe-area-inset-top)))}
          .sb{padding-bottom:max(100px,calc(80px + env(safe-area-inset-bottom)))}
          .snav{padding-bottom:max(22px,env(safe-area-inset-bottom))}
        }
      `}</style>

      {/* Syncing indicator */}
      {syncing && (
        <div style={{position:"fixed",top:0,left:0,right:0,zIndex:999,background:"#A855F7",padding:"6px",textAlign:"center",fontSize:12,fontWeight:600,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
          <div style={{width:12,height:12,border:"2px solid #fff",borderTop:"2px solid transparent",borderRadius:"50%",animation:"spin .7s linear infinite"}}/>
          Sincronizando com a nuvem…
        </div>
      )}

      {view==="principles" && <PrinciplesView onBack={backToSchedule}/>}
      {view==="preview" && activeWorkout && <WorkoutPreviewView workoutKey={activeWorkout} data={data} onBack={backToSchedule} onStart={startWorkout}/>}
      {view==="workout" && activeWorkout && <WorkoutView workoutKey={activeWorkout} data={data} updateData={updateData} saveSessionCloud={saveSessionCloud} onBack={backToSchedule}/>}
      {view==="schedule" && (
        <>
          {tab==="home" && <ScheduleView data={data} onWorkout={openPreview} onPrinciples={()=>setView("principles")}/>}
          {tab==="history" && <HistoryView data={data} updateData={updateData} deleteSessionCloud={deleteSessionCloud}/>}
          <BottomNav tab={tab} setTab={setTab}/>
        </>
      )}
    </div>
  );
}

// ─── BOTTOM NAV ───
function BottomNav({tab, setTab}){
  const items=[
    {id:"home", label:"Treinos", icon:"🏋️"},
    {id:"history", label:"Histórico", icon:"📊"},
  ];
  return(
    <div className="snav" style={{
      position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",
      width:"100%",maxWidth:430,
      background:"#10101Ef0",backdropFilter:"blur(20px)",WebkitBackdropFilter:"blur(20px)",
      borderTop:"1px solid #1E1E30",
      display:"flex",paddingTop:10,zIndex:100,
    }}>
      {items.map(it=>(
        <button key={it.id} onClick={()=>setTab(it.id)} style={{
          flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:3,
          padding:"4px 0 6px",
          color:tab===it.id?"#A78BFA":"#555",
          transition:"color .2s",
        }}>
          <span style={{fontSize:20}}>{it.icon}</span>
          <span style={{fontSize:11,fontWeight:tab===it.id?700:500}}>{it.label}</span>
          {tab===it.id&&<div style={{width:18,height:3,borderRadius:100,background:"#A78BFA",marginTop:1}}/>}
        </button>
      ))}
    </div>
  );
}

// ─── WORKOUT PREVIEW VIEW ───
function WorkoutPreviewView({workoutKey, data, onBack, onStart}){
  const workout = WORKOUTS_DATA[workoutKey];
  const lastSession = getLastSession(data, workoutKey);
  const EMOJIS = {A:"🦵", B:"🔙", C:"⚡", D:"💪", E:"🌟"};

  return(
    <div style={{display:"flex",flexDirection:"column",minHeight:"100dvh",background:"#0C0C14"}}>
      {/* Header */}
      <div className="st" style={{padding:"52px 20px 16px",background:"#10101E",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}>
          <button onClick={onBack} style={{background:"#1E1E30",borderRadius:10,width:36,height:36,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>‹</button>
          <div style={{flex:1}}>
            <div style={{fontWeight:800,fontSize:20}}>{workout.label}</div>
            <div style={{color:"#8B89A0",fontSize:13}}>{workout.focus}</div>
          </div>
          <div style={{width:48,height:48,borderRadius:14,background:workout.color+"22",border:`1px solid ${workout.color}44`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24}}>
            {EMOJIS[workoutKey]||"🏋️"}
          </div>
        </div>
        {/* Stats row */}
        <div style={{display:"flex",gap:8}}>
          <div style={{flex:1,background:"#1A1A2E",borderRadius:12,padding:"10px 12px",textAlign:"center"}}>
            <div style={{fontSize:18,fontWeight:800,color:workout.color}}>{workout.exercises.length}</div>
            <div style={{fontSize:11,color:"#555"}}>exercícios</div>
          </div>
          <div style={{flex:1,background:"#1A1A2E",borderRadius:12,padding:"10px 12px",textAlign:"center"}}>
            <div style={{fontSize:18,fontWeight:800,color:workout.color}}>
              {workout.exercises.reduce((s,e)=>s+e.sets.length,0)}
            </div>
            <div style={{fontSize:11,color:"#555"}}>séries totais</div>
          </div>
          <div style={{flex:1,background:"#1A1A2E",borderRadius:12,padding:"10px 12px",textAlign:"center"}}>
            <div style={{fontSize:18,fontWeight:800,color:workout.color}}>
              {(()=>{
                // ~40s per set + avg rest between sets + ~2min transition per exercise
                const totalSets = workout.exercises.reduce((s,e)=>s+e.sets.length,0);
                const avgRest = workout.exercises.reduce((s,e)=>s+(e.rest[0]+e.rest[1])/2,0) / workout.exercises.length;
                const setTime = 40;
                const transitionTime = 120;
                const totalSecs = totalSets * (setTime + avgRest) + workout.exercises.length * transitionTime;
                const mins = Math.round(totalSecs / 60);
                return `~${mins}min`;
              })()}
            </div>
            <div style={{fontSize:11,color:"#555"}}>⏱ estimado</div>
          </div>
        </div>
      </div>

      {/* Exercise list */}
      <div style={{flex:1,overflowY:"auto",WebkitOverflowScrolling:"touch",padding:"16px 16px 120px"}}>
        {lastSession && (
          <div style={{background:"#FFD70010",border:"1px solid #FFD70025",borderRadius:12,padding:"10px 14px",marginBottom:14,display:"flex",gap:8,alignItems:"center"}}>
            <span style={{fontSize:16}}>📅</span>
            <span style={{fontSize:12,color:"#B0A060"}}>Último treino: {formatDateLong(lastSession.date)}</span>
          </div>
        )}
        <div style={{fontSize:11,fontWeight:700,color:"#555",letterSpacing:1,marginBottom:10}}>EXERCÍCIOS</div>
        {workout.exercises.map((ex, i)=>{
          const prevData = lastSession?.log?.[ex.id];
          return(
            <div key={ex.id} className="fadeUp" style={{background:"#13131F",border:"1px solid #1E1E30",borderRadius:16,padding:"14px 16px",marginBottom:8,display:"flex",gap:12,alignItems:"flex-start",animationDelay:`${i*.04}s`}}>
              {/* Number badge */}
              <div style={{width:32,height:32,borderRadius:10,background:workout.color+"22",border:`1px solid ${workout.color}33`,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,fontSize:13,color:workout.color,flexShrink:0,marginTop:1}}>
                {i+1}
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:700,fontSize:15,marginBottom:2}}>{ex.name}</div>
                <div style={{fontSize:12,color:"#8B89A0",marginBottom:4}}>{ex.equipment}</div>
                {/* Sets summary */}
                <div style={{display:"flex",flexWrap:"wrap",gap:4,marginBottom:prevData?6:0}}>
                  {ex.sets.map((s,si)=>(
                    <span key={si} style={{background:"#1A1A2E",borderRadius:6,padding:"2px 7px",fontSize:11,color:"#666",border:"1px solid #2A2A40"}}>
                      {s.label?`${s.label}: `:""}
                      {prevData?.sets?.[si]?.kg ? (
                        <span style={{color:workout.color,fontWeight:700}}>{prevData.sets[si].kg}kg × {prevData.sets[si].reps||s.reps}</span>
                      ) : (
                        <span>{s.reps} reps</span>
                      )}
                    </span>
                  ))}
                </div>
                {/* Previous obs */}
                {prevData?.obs && (
                  <div style={{background:"#FFD70010",border:"1px solid #FFD70022",borderRadius:8,padding:"5px 9px",fontSize:11,color:"#B0A060",display:"flex",gap:5,alignItems:"flex-start"}}>
                    <span>💡</span><span>{prevData.obs}</span>
                  </div>
                )}
              </div>
              {/* Rest badge */}
              <div style={{fontSize:10,color:"#444",textAlign:"right",flexShrink:0,marginTop:2}}>
                <div style={{fontWeight:600}}>{Math.floor(ex.rest[0]/60)}:{String(ex.rest[0]%60).padStart(2,"0")}</div>
                <div>descanso</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Start button fixed at bottom */}
      <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:430,padding:"16px 20px 32px",background:"linear-gradient(to top, #0C0C14 70%, transparent)",zIndex:50}}>
        <button onClick={onStart} style={{width:"100%",background:workout.color,borderRadius:16,padding:"17px",fontWeight:800,fontSize:17,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",gap:10,boxShadow:`0 6px 24px ${workout.color}55`,border:"none"}}>
          <span style={{fontSize:20}}>▶</span> Iniciar Treino
        </button>
      </div>
    </div>
  );
}

// ─── HISTORY VIEW ───
function HistoryView({data, updateData, deleteSessionCloud}){
  // Gather all sessions grouped by workout key, sorted by date desc
  const allSessions = Object.entries(data)
    .filter(([k])=>k.startsWith("session_"))
    .map(([k,v])=>({key:k, workoutKey:k.split("_")[1], ...v}))
    .sort((a,b)=>new Date(b.date)-new Date(a.date));

  // Group by workoutKey
  const grouped = {};
  allSessions.forEach(s=>{
    if(!grouped[s.workoutKey]) grouped[s.workoutKey]=[];
    grouped[s.workoutKey].push(s);
  });

  const [expanded, setExpanded] = useState({});
  const [expandedSession, setExpandedSession] = useState({});

  const deleteSession = (key) => {
    if (deleteSessionCloud) {
      deleteSessionCloud(key);
    } else {
      const newData = {...data};
      delete newData[key];
      updateData(newData);
    }
  };

  const totalTreinos = allSessions.length;
  const thisWeek = allSessions.filter(s=>{
    const d=new Date(s.date); const now=new Date();
    return (now-d)/86400000<=7;
  }).length;

  if(allSessions.length===0){
    return(
      <div className="sb" style={{height:"100dvh",overflowY:"auto",WebkitOverflowScrolling:"touch"}}>
        <div className="st" style={{padding:"52px 22px 20px",background:"linear-gradient(180deg,#10101E,#0C0C14)"}}>
          <h1 style={{fontSize:24,fontWeight:900,letterSpacing:-0.5,marginBottom:4}}>📊 Histórico</h1>
          <p style={{color:"#8B89A0",fontSize:13}}>Todos os seus treinos registrados</p>
        </div>
        <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"80px 22px",textAlign:"center"}}>
          <div style={{fontSize:56,marginBottom:16}}>📭</div>
          <div style={{fontWeight:700,fontSize:18,marginBottom:8}}>Nenhum treino ainda</div>
          <div style={{color:"#8B89A0",fontSize:14,lineHeight:1.6}}>Complete um treino e ele aparecerá aqui com todos os detalhes de carga e séries.</div>
        </div>
      </div>
    );
  }

  return(
    <div className="sb" style={{height:"100dvh",overflowY:"auto",WebkitOverflowScrolling:"touch"}}>
      <div className="st" style={{padding:"52px 22px 20px",background:"linear-gradient(180deg,#10101E,#0C0C14)"}}>
        <h1 style={{fontSize:24,fontWeight:900,letterSpacing:-0.5,marginBottom:4}}>📊 Histórico</h1>
        <p style={{color:"#8B89A0",fontSize:13}}>Todos os seus treinos registrados</p>

        {/* Summary chips */}
        <div style={{display:"flex",gap:10,marginTop:16}}>
          {[
            {label:"Total", value:totalTreinos, icon:"💪", color:"#A78BFA"},
            {label:"Esta semana", value:thisWeek, icon:"📅", color:"#5B8AF0"},
            {label:"Treinos", value:Object.keys(grouped).length, icon:"📋", color:"#27AE60"},
          ].map((c,i)=>(
            <div key={i} style={{flex:1,background:"#13131F",border:"1px solid #1E1E30",borderRadius:14,padding:"10px 8px",textAlign:"center"}}>
              <div style={{fontSize:16,marginBottom:3}}>{c.icon}</div>
              <div style={{fontWeight:800,fontSize:18,color:c.color}}>{c.value}</div>
              <div style={{fontSize:10,color:"#666",marginTop:1}}>{c.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{padding:"8px 16px 16px"}}>
        {/* Per-workout accordion */}
        {Object.entries(WORKOUTS_DATA).map(([wKey,wDef])=>{
          const sessions = grouped[wKey];
          if(!sessions||!sessions.length) return null;
          const isOpen = expanded[wKey];

          return(
            <div key={wKey} style={{marginBottom:12}}>
              {/* Workout group header */}
              <button
                onClick={()=>setExpanded(prev=>({...prev,[wKey]:!isOpen}))}
                style={{width:"100%",background:"#13131F",border:`1px solid ${isOpen?wDef.color+"55":"#1E1E30"}`,borderRadius:isOpen?"18px 18px 0 0":18,padding:"14px 16px",display:"flex",alignItems:"center",gap:12,textAlign:"left"}}
              >
                <div style={{width:40,height:40,borderRadius:12,background:wDef.color+"22",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:900,fontSize:15,color:wDef.color,flexShrink:0}}>
                  {wKey}
                </div>
                <div style={{flex:1}}>
                  <div style={{fontWeight:700,fontSize:15}}>{wDef.label}</div>
                  <div style={{color:"#8B89A0",fontSize:12,marginTop:1}}>{sessions.length} sessão{sessions.length>1?"ões":""} • Último: {formatDate(sessions[0].date)}</div>
                </div>
                <span style={{color:wDef.color,fontSize:13,transform:isOpen?"rotate(180deg)":"none",transition:"transform .2s",display:"inline-block"}}>▼</span>
              </button>

              {isOpen&&(
                <div style={{background:"#0F0F1A",border:`1px solid ${wDef.color}33`,borderTop:"none",borderRadius:"0 0 18px 18px",overflow:"hidden"}}>
                  {sessions.map((session,si)=>{
                    const sessionOpen = expandedSession[session.key];
                    const dateStr = formatDateLong(session.date);
                    const exKeys = Object.keys(session.log||{});

                    return(
                      <div key={session.key} style={{borderTop:si>0?"1px solid #1A1A2E":"none"}}>
                        {/* Session header */}
                        <button
                          onClick={()=>setExpandedSession(prev=>({...prev,[session.key]:!sessionOpen}))}
                          style={{width:"100%",padding:"13px 16px",display:"flex",alignItems:"center",gap:10,textAlign:"left"}}
                        >
                          <div style={{width:8,height:8,borderRadius:"50%",background:wDef.color,flexShrink:0}}/>
                          <div style={{flex:1}}>
                            <div style={{fontWeight:600,fontSize:14}}>{dateStr}</div>
                            <div style={{color:"#666",fontSize:12,marginTop:1}}>{exKeys.length} exercício{exKeys.length!==1?"s":""} registrado{exKeys.length!==1?"s":""}</div>
                          </div>
                          <button
                            onClick={e=>{e.stopPropagation();if(confirm("Excluir este treino?"))deleteSession(session.key);}}
                            style={{color:"#A855F7",fontSize:12,fontWeight:600,padding:"4px 8px",background:"#A855F715",borderRadius:8,border:"1px solid #A855F730",marginRight:6}}
                          >Excluir</button>
                          <span style={{color:"#555",fontSize:14,transform:sessionOpen?"rotate(180deg)":"none",transition:"transform .2s",display:"inline-block"}}>▼</span>
                        </button>

                        {sessionOpen&&(
                          <div style={{padding:"0 16px 14px"}}>
                            {exKeys.length===0&&(
                              <div style={{color:"#555",fontSize:13,padding:"8px 0"}}>Nenhum exercício registrado nesta sessão.</div>
                            )}
                            {exKeys.map(exId=>{
                              const exDef = wDef.exercises.find(e=>e.id===exId);
                              const exLog = session.log[exId];
                              const doneSets = (exLog?.sets||[]).filter(s=>s.kg||s.reps);
                              if(!doneSets.length&&!exLog?.obs) return null;
                              return(
                                <div key={exId} style={{background:"#13131F",border:"1px solid #1E1E30",borderRadius:14,padding:"12px 14px",marginBottom:8}}>
                                  <div style={{fontWeight:700,fontSize:14,marginBottom:8,color:"#F2F0FA"}}>{exDef?.name||exId}</div>
                                  {doneSets.map((s,si)=>(
                                    <div key={si} style={{display:"flex",alignItems:"center",gap:8,marginBottom:5}}>
                                      <span style={{fontSize:11,color:wDef.color,fontWeight:700,minWidth:50}}>Série {si+1}</span>
                                      <span style={{background:"#1E1E30",borderRadius:8,padding:"3px 10px",fontSize:13,fontWeight:600,color:"#F2F0FA"}}>
                                        {s.kg||"—"}kg × {s.reps||"—"} reps
                                      </span>
                                      {exLog?.sets?.[si]?.done&&<span style={{color:"#27AE60",fontSize:12}}>✓</span>}
                                    </div>
                                  ))}
                                  {exLog?.obs&&(
                                    <div style={{marginTop:8,background:"#FFD70010",border:"1px solid #FFD70025",borderRadius:10,padding:"8px 10px",display:"flex",gap:6,alignItems:"flex-start"}}>
                                      <span style={{fontSize:13,flexShrink:0}}>📝</span>
                                      <span style={{fontSize:12,color:"#E6D28A",fontStyle:"italic",lineHeight:1.5}}>{exLog.obs}</span>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ScheduleView({data,onWorkout,onPrinciples}){
  const sessionKeys=Object.keys(data).filter(k=>k.startsWith("session_"));
  const streak=calcStreak(sessionKeys,data);

  // Find the most recent session overall
  const lastSession = sessionKeys
    .map(k=>({key:k, workoutKey:k.split("_")[1], ts:parseInt(k.split("_")[2]), ...data[k]}))
    .filter(s=>!isNaN(s.ts))
    .sort((a,b)=>b.ts-a.ts)[0];

  const ORDER = ["A","B","C","D","E"];
  const lastKey = lastSession?.workoutKey || null;
  const lastIdx = lastKey ? ORDER.indexOf(lastKey) : -1;
  const nextKey = ORDER[(lastIdx + 1) % ORDER.length];
  const nextWorkout = WORKOUTS_DATA[nextKey];

  // Was the last workout done today?
  const doneToday = lastSession && new Date(lastSession.ts).toDateString() === new Date().toDateString();

  return(
    <div className="sb" style={{overflowY:"auto",height:"100dvh",WebkitOverflowScrolling:"touch"}}>
      <div className="st" style={{padding:"52px 22px 20px",background:"linear-gradient(180deg,#10101E 0%,#0C0C14 100%)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
          <div>
            <div style={{fontSize:13,color:"#8B89A0",fontWeight:500,marginBottom:4}}>Olá, Nati 💪</div>
            <h1 style={{fontSize:26,fontWeight:900,letterSpacing:-0.5}}>🏋️ Treino da Nati</h1>
          </div>
          <div style={{background:"#1A1A2E",borderRadius:100,padding:"7px 13px",display:"flex",alignItems:"center",gap:5}}>
            <span style={{fontSize:15}}>🔥</span>
            <span style={{fontWeight:700,fontSize:14}}>{streak}</span>
            <span style={{color:"#8B89A0",fontSize:12}}>dias</span>
          </div>
        </div>

        {/* Next workout card */}
        <button onClick={()=>onWorkout(nextKey)} className="scaleIn"
          style={{width:"100%",background:`linear-gradient(135deg,${nextWorkout.color}22,${nextWorkout.color}0a)`,border:`1px solid ${nextWorkout.color}44`,borderRadius:22,padding:18,textAlign:"left",position:"relative",overflow:"hidden"}}>
          <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:nextWorkout.color,borderRadius:"22px 22px 0 0"}}/>

          {/* Label */}
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
            <span style={{fontSize:11,color:nextWorkout.color,fontWeight:700,letterSpacing:1,textTransform:"uppercase"}}>
              {doneToday ? "JÁ TREINEI HOJE — PRÓXIMO TREINO" : lastKey ? "PRÓXIMO TREINO" : "COMECE POR AQUI"}
            </span>
          </div>

          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:4}}>
            <div style={{fontSize:22,fontWeight:900}}>{nextWorkout.label}</div>
            {/* Sequence pills */}
            <div style={{display:"flex",gap:3}}>
              {ORDER.map(k=>(
                <div key={k} style={{
                  width:22,height:22,borderRadius:6,
                  background: k===nextKey ? nextWorkout.color : ORDER.indexOf(k)<=lastIdx && lastIdx>=0 ? "#27AE6033" : "#1E1E30",
                  display:"flex",alignItems:"center",justifyContent:"center",
                  fontSize:10,fontWeight:800,
                  color: k===nextKey ? "#fff" : ORDER.indexOf(k)<=lastIdx && lastIdx>=0 ? "#27AE60" : "#444",
                  border: k===nextKey ? "none" : ORDER.indexOf(k)<=lastIdx && lastIdx>=0 ? "1px solid #27AE6055" : "1px solid #2A2A40"
                }}>{k}</div>
              ))}
            </div>
          </div>

          <div style={{fontSize:13,color:"#8B89A0",marginBottom:16}}>{nextWorkout.focus} • {nextWorkout.exercises.length} exercícios • ⏱ {(w=>{ const s=w.exercises.reduce((a,e)=>a+e.sets.length,0); const r=w.exercises.reduce((a,e)=>a+(e.rest[0]+e.rest[1])/2,0)/w.exercises.length; const m=Math.round((s*(40+r)+w.exercises.length*120)/60); return m>=60?`${Math.floor(m/60)}h${m%60>0?String(m%60).padStart(2,"0"):""}min`:`${m}min`; })(nextWorkout)}</div>

          {lastKey && (
            <div style={{fontSize:12,color:"#666",marginBottom:14}}>
              Último: <span style={{color:WORKOUTS_DATA[lastKey].color,fontWeight:700}}>{WORKOUTS_DATA[lastKey].label}</span>
              {lastSession && <span> • {formatDate(new Date(lastSession.ts).toISOString())}</span>}
            </div>
          )}

          <div style={{background:nextWorkout.color,borderRadius:12,padding:"11px 20px",display:"inline-flex",alignItems:"center",gap:8,fontWeight:700,fontSize:14,color:"#fff"}}>
            ▶ Iniciar Treino
          </div>
        </button>
      </div>

      <div style={{padding:"0 22px"}}>
        {/* Sequence tracker */}
        <Label>Sequência de treinos</Label>
        <div style={{background:"#13131F",border:"1px solid #1E1E30",borderRadius:18,padding:"16px",marginBottom:24}}>
          <div style={{display:"flex",gap:8,alignItems:"center",justifyContent:"center"}}>
            {ORDER.map((k,i)=>{
              const w=WORKOUTS_DATA[k];
              const isNext=k===nextKey;
              const isDone=lastIdx>=0 && i<=lastIdx;
              const last=getLastSession(data,k);
              return(
                <div key={k} style={{display:"flex",flexDirection:"column",alignItems:"center",flex:1}}>
                  {/* Connector line */}
                  {i>0&&(
                    <div style={{position:"absolute"}}/>
                  )}
                  <button onClick={()=>onWorkout(k)} style={{
                    width:"100%",aspectRatio:"1",borderRadius:14,
                    background: isNext ? w.color : isDone ? w.color+"22" : "#1A1A2E",
                    border: isNext ? `none` : isDone ? `1.5px solid ${w.color}55` : "1.5px solid #2A2A40",
                    display:"flex",alignItems:"center",justifyContent:"center",
                    flexDirection:"column",gap:2,
                    boxShadow: isNext ? `0 4px 18px ${w.color}44` : "none",
                    transform: isNext ? "scale(1.08)" : "scale(1)",
                    transition:"all .2s",
                  }}>
                    <span style={{fontWeight:900,fontSize:16,color:isNext?"#fff":isDone?w.color:"#444"}}>{k}</span>
                    {isDone&&!isNext&&<span style={{fontSize:10,color:w.color}}>✓</span>}
                    {isNext&&<span style={{fontSize:10,color:"#ffffffaa"}}>next</span>}
                  </button>
                  {last&&(
                    <div style={{fontSize:9,color:"#555",marginTop:4,textAlign:"center"}}>{formatDate(last.date)}</div>
                  )}
                </div>
              );
            })}
          </div>
          {lastKey&&(
            <div style={{marginTop:14,paddingTop:12,borderTop:"1px solid #1A1A2E",fontSize:12,color:"#666",textAlign:"center"}}>
              Você completou <span style={{color:"#A78BFA",fontWeight:700}}>{sessionKeys.length} treino{sessionKeys.length!==1?"s":""}</span> no total
            </div>
          )}
        </div>

        <Label>Todos os Treinos</Label>
        <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:16}}>
          {ORDER.map((key,i)=>{
            const w=WORKOUTS_DATA[key];
            const last=getLastSession(data,key);
            const isNext=key===nextKey;
            return(
              <button key={key} onClick={()=>onWorkout(key)} className="fadeUp"
                style={{background:isNext?`${w.color}14`:"#13131F",border:`1px solid ${isNext?w.color+"55":"#1E1E30"}`,borderRadius:18,padding:"14px 16px",textAlign:"left",display:"flex",gap:14,alignItems:"center",animationDelay:`${i*.05}s`}}>
                <div style={{width:46,height:46,borderRadius:14,background:w.color+"22",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0,border:`1px solid ${w.color}33`}}>
                  {["🦵","🔙","⚡","💪","🌟"][i]}
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:2,alignItems:"center"}}>
                    <span style={{fontWeight:700,fontSize:15}}>{w.label}</span>
                    {isNext&&<span style={{fontSize:10,background:w.color,color:"#fff",borderRadius:100,padding:"2px 8px",fontWeight:700}}>PRÓXIMO</span>}
                  </div>
                  <div style={{color:"#8B89A0",fontSize:12}}>{w.focus} • {w.exercises.length} exercícios • ⏱ {(w=>{ const s=w.exercises.reduce((a,e)=>a+e.sets.length,0); const r=w.exercises.reduce((a,e)=>a+(e.rest[0]+e.rest[1])/2,0)/w.exercises.length; const m=Math.round((s*(40+r)+w.exercises.length*120)/60); return m>=60?`${Math.floor(m/60)}h${m%60>0?String(m%60).padStart(2,"0"):""}min`:`${m}min`; })(w)}</div>
                  {last&&<div style={{color:w.color+"88",fontSize:11,marginTop:2}}>✓ Último: {formatDate(last.date)}</div>}
                  {!last&&<div style={{color:"#555",fontSize:11,marginTop:2}}>Ainda não realizado</div>}
                </div>
                <span style={{color:"#333",fontSize:18}}>›</span>
              </button>
            );
          })}
        </div>

        <button onClick={onPrinciples} style={{width:"100%",background:"#13131F",border:"1px solid #1E1E30",borderRadius:18,padding:"14px 16px",display:"flex",alignItems:"center",gap:12,marginBottom:24}}>
          <div style={{width:46,height:46,borderRadius:14,background:"#FFD70022",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>📋</div>
          <div style={{flex:1,textAlign:"left"}}>
            <div style={{fontWeight:700}}>Princípios do Treino</div>
            <div style={{color:"#8B89A0",fontSize:12}}>Aquecimento, pirâmide, falha, vacuum…</div>
          </div>
          <span style={{color:"#333",fontSize:18}}>›</span>
        </button>
      </div>
    </div>
  );
}

function PrinciplesView({onBack}){
  return(
    <div style={{height:"100dvh",overflowY:"auto",WebkitOverflowScrolling:"touch"}}>
      <div className="st" style={{padding:"52px 22px 16px",background:"#10101E",position:"sticky",top:0,zIndex:10,display:"flex",alignItems:"center",gap:12}}>
        <button onClick={onBack} style={{width:36,height:36,borderRadius:10,background:"#1E1E30",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>‹</button>
        <h2 style={{fontWeight:800,fontSize:20}}>Princípios do Treino</h2>
      </div>
      <div style={{padding:"16px 22px 40px",display:"flex",flexDirection:"column",gap:10}}>
        {PRINCIPLES.map((p,i)=>(
          <div key={i} className="fadeUp" style={{background:"#13131F",border:"1px solid #1E1E30",borderRadius:18,padding:18,animationDelay:`${i*.04}s`}}>
            <div style={{display:"flex",gap:12,alignItems:"flex-start"}}>
              <div style={{fontSize:26,lineHeight:1,flexShrink:0,marginTop:2}}>{p.icon}</div>
              <div>
                <div style={{fontWeight:700,fontSize:15,marginBottom:5}}>{p.title}</div>
                <div style={{color:"#9B99B0",fontSize:13,lineHeight:1.65}}>{p.text}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function WorkoutView({workoutKey,data,updateData,saveSessionCloud,onBack}){
  const workout=WORKOUTS_DATA[workoutKey];
  const [expandedEx,setExpandedEx]=useState(0);
  const [sessionLog,setSessionLog]=useState({});
  const [completedEx,setCompletedEx]=useState(new Set());
  const [showFinish,setShowFinish]=useState(false);
  const [startTime]=useState(()=>new Date());
  const [elapsed,setElapsed]=useState(0);
  const lastSession=getLastSession(data,workoutKey);

  // Workout elapsed timer
  useEffect(()=>{
    const t=setInterval(()=>setElapsed(Math.floor((Date.now()-startTime)/1000)),1000);
    return()=>clearInterval(t);
  },[startTime]);

  const fmtElapsed=s=>{
    const m=Math.floor(s/60); const sec=s%60;
    return `${m}m ${String(sec).padStart(2,"0")}s`;
  };

  const updateExLog=(exId,sets,obs)=>setSessionLog(prev=>({...prev,[exId]:{sets,obs}}));
  const markDone=(exId)=>{
    setCompletedEx(prev=>{const n=new Set(prev);n.add(exId);return n;});
    const nextIdx=workout.exercises.findIndex(e=>e.id===exId)+1;
    if(nextIdx<workout.exercises.length)setExpandedEx(nextIdx);
    else setShowFinish(true);
  };
  const finishWorkout=()=>{
    const key=`session_${workoutKey}_${Date.now()}`;
    const sessionData={date:new Date().toISOString(),log:sessionLog,duration:elapsed,startTime:startTime.toISOString(),endTime:new Date().toISOString()};
    const newData={...data,[key]:sessionData};
    updateData(newData);
    // Save to Supabase
    if(saveSessionCloud) saveSessionCloud(key, sessionData);
    onBack();
  };
  const progress=completedEx.size/workout.exercises.length;

  // Days of week for the MFIT-style card
  const DAY_LETTERS=["S","T","Q","Q","S","S","D"];
  const todayIdx=new Date().getDay(); // 0=Sun

  return(
    <div style={{height:"100dvh",display:"flex",flexDirection:"column"}}>
      {/* Finish modal overlay */}
      {showFinish&&(
        <div className="scaleIn" style={{position:"absolute",inset:0,zIndex:200,background:"#0C0C14ee",display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>
          <div style={{background:"#F8F8FF",borderRadius:28,padding:"32px 28px",width:"100%",maxWidth:360,textAlign:"center",color:"#111"}}>
            {/* Header */}
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <span style={{fontSize:20}}>🏋️</span>
                <span style={{fontWeight:900,fontSize:14,letterSpacing:.5}}>TREINO DA NATI</span>
              </div>
              <div style={{fontSize:13,color:"#888"}}>
                📅 {new Date().toLocaleDateString("pt-BR")}
              </div>
            </div>

            {/* Icon */}
            <div style={{width:70,height:70,borderRadius:"50%",background:workout.color+"22",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px",border:`2px solid ${workout.color}44`}}>
              <span style={{fontSize:34}}>🏋️</span>
            </div>

            <div style={{fontWeight:900,fontSize:22,marginBottom:16,color:"#111"}}>Treino Concluído!</div>

            {/* Time */}
            <div style={{fontSize:14,color:"#888",marginBottom:4}}>Tempo de treino:</div>
            <div style={{fontWeight:900,fontSize:40,color:"#111",letterSpacing:-1,marginBottom:8}}>{fmtElapsed(elapsed)}</div>
            <div style={{fontSize:13,color:"#888",marginBottom:24}}>
              <span style={{fontWeight:700,color:"#555"}}>Início:</span> {startTime.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit",second:"2-digit"})}
              {"   "}
              <span style={{fontWeight:700,color:"#555"}}>Fim:</span> {new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit",second:"2-digit"})}
            </div>

            {/* Week dots */}
            <div style={{display:"flex",justifyContent:"center",gap:8,marginBottom:28}}>
              {DAY_LETTERS.map((d,i)=>{
                // Check if had a session on this weekday (Sun=0 in JS, our array Sun=6)
                const jsDay=i===6?0:i+1;
                const isToday=jsDay===todayIdx;
                const now=new Date(); const weekStart=new Date(now); weekStart.setDate(now.getDate()-(now.getDay()===0?6:now.getDay()-1)); weekStart.setHours(0,0,0,0);
                const hadSession=isToday||Object.keys(data).filter(k=>k.startsWith("session_")).some(k=>{
                  const ts=parseInt(k.split("_")[2]); if(isNaN(ts))return false;
                  const sd=new Date(ts); return sd>=weekStart&&sd.getDay()===jsDay;
                });
                return(
                  <div key={d} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
                    <div style={{
                      width:34,height:34,borderRadius:"50%",
                      background:hadSession?workout.color:"transparent",
                      border:`2px solid ${hadSession?workout.color:"#DDD"}`,
                      display:"flex",alignItems:"center",justifyContent:"center",
                      color:hadSession?"#fff":"#CCC",fontSize:16,fontWeight:700,
                    }}>
                      {hadSession?"✓":""}
                    </div>
                    <span style={{fontSize:11,color:isToday?"#111":"#AAA",fontWeight:isToday?700:400}}>{d}</span>
                  </div>
                );
              })}
            </div>

            <button onClick={finishWorkout}
              style={{width:"100%",background:workout.color,borderRadius:16,padding:"16px",fontWeight:800,fontSize:16,color:"#fff",letterSpacing:.3}}>
              💾 Salvar Treino
            </button>
          </div>
        </div>
      )}

      <div className="st" style={{padding:"52px 20px 14px",background:"#10101E",flexShrink:0}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
          <button onClick={onBack} style={{background:"#1E1E30",borderRadius:10,width:36,height:36,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>‹</button>
          <div style={{textAlign:"center"}}>
            <div style={{fontWeight:800,fontSize:17}}>{workout.label}</div>
            <div style={{color:"#8B89A0",fontSize:12}}>{fmtElapsed(elapsed)}</div>
          </div>
          <button onClick={()=>setShowFinish(true)}
            style={{background:workout.color,borderRadius:10,padding:"8px 12px",fontWeight:700,fontSize:12,color:"#fff",border:"none",lineHeight:1.3,textAlign:"center"}}>
            Concluir<br/>Treino
          </button>
        </div>
        <div style={{background:"#1A1A2E",borderRadius:100,height:5,overflow:"hidden"}}>
          <div style={{width:`${progress*100}%`,height:"100%",background:workout.color,borderRadius:100,transition:"width .4s"}}/>
        </div>
        <div style={{display:"flex",justifyContent:"space-between",marginTop:5,fontSize:11,color:"#555"}}>
          <span>{completedEx.size}/{workout.exercises.length} exercícios</span>
          <span>{Math.round(progress*100)}%</span>
        </div>
      </div>

      <div style={{flex:1,overflowY:"auto",WebkitOverflowScrolling:"touch",padding:"12px 16px 32px"}}>
        {lastSession&&(
          <div style={{background:"#1A1A2E",border:"1px solid #2A2A40",borderRadius:14,padding:"12px 14px",marginBottom:12,display:"flex",gap:10,alignItems:"center"}}>
            <span style={{fontSize:18}}>📅</span>
            <div>
              <div style={{fontSize:12,color:"#8B89A0"}}>Último treino: {formatDate(lastSession.date)}</div>
              <div style={{fontSize:13,color:"#C9C7DA"}}>Histórico visível em cada exercício ↓</div>
            </div>
          </div>
        )}
        {workout.exercises.map((ex,idx)=>(
          <ExCard
            key={ex.id} ex={ex} idx={idx} color={workout.color}
            expanded={expandedEx===idx} done={completedEx.has(ex.id)}
            onToggle={()=>setExpandedEx(prev=>prev===idx?-1:idx)}
            onDone={()=>markDone(ex.id)}
            lastData={lastSession?.log?.[ex.id]}
            onUpdateLog={(s,o)=>updateExLog(ex.id,s,o)}
          />
        ))}
      </div>
    </div>
  );
}

function ExCard({ex,idx,color,expanded,done,onToggle,onDone,lastData,onUpdateLog}){
  const [sets,setSets]=useState(()=>ex.sets.map((_,i)=>({kg:lastData?.sets?.[i]?.kg||"",reps:lastData?.sets?.[i]?.reps||"",done:false})));
  const [obs,setObs]=useState("");
  const [restSec,setRestSec]=useState(0);
  const [restRunning,setRestRunning]=useState(false);
  const restRef=useRef(null);

  useEffect(()=>{
    if(restRunning){restRef.current=setTimeout(()=>setRestSec(t=>t+1),1000);}
    return()=>clearTimeout(restRef.current);
  },[restRunning,restSec]);

  const startRest=()=>{setRestSec(0);setRestRunning(true);};
  const stopRest=()=>{setRestRunning(false);setRestSec(0);};
  const fmt=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;

  // Color logic: grey → green at min → red at max
  const minSec=ex.rest[0]; const maxSec=ex.rest[1];
  const reachedMin=restSec>=minSec;
  const reachedMax=restSec>=maxSec;
  const timerColor = !restRunning ? "#F2F0FA" : reachedMax ? "#A855F7" : reachedMin ? "#27AE60" : "#F0A500";
  const progressPct = Math.min(restSec/maxSec,1)*100;
  const progressColor = reachedMax ? "#A855F7" : reachedMin ? "#27AE60" : "#F0A500";

  const doneCount=sets.filter(s=>s.kg||s.reps).length;
  const allDone=sets.every(s=>s.done);

  const toggleSet=(i)=>{
    const updated=sets.map((s,si)=>si===i?{...s,done:!s.done}:s);
    setSets(updated);
    if(!sets[i].done)startRest();
    onUpdateLog(updated,obs);
  };
  const updSet=(i,f,v)=>{
    const updated=sets.map((s,si)=>si===i?{...s,[f]:v}:s);
    setSets(updated);
    onUpdateLog(updated,obs);
  };

  const prevObs=lastData?.obs||"";

  return(
    <div className="fadeUp" style={{background:"#13131F",border:`1px solid ${done?color+"55":expanded?color+"25":"#1E1E30"}`,borderRadius:20,marginBottom:10,overflow:"hidden",animationDelay:`${idx*.04}s`,opacity:done&&!expanded?.75:1}}>
      {/* Header */}
      <button onClick={onToggle} style={{width:"100%",padding:16,display:"flex",gap:12,alignItems:"center",textAlign:"left"}}>
        <div style={{width:38,height:38,borderRadius:10,background:done?color+"33":"#1E1E30",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,fontSize:14,color:done?color:"#666",flexShrink:0}}>
          {done?"✓":idx+1}
        </div>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontWeight:700,fontSize:15,marginBottom:1}}>{ex.name}</div>
          <div style={{color:"#8B89A0",fontSize:12}}>{ex.equipment} • {ex.sets.length} séries</div>
        </div>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          {doneCount>0&&<span style={{background:color+"22",color:color,borderRadius:100,padding:"2px 8px",fontSize:11,fontWeight:700}}>{doneCount}/{sets.length}</span>}
          <span style={{color:"#333",fontSize:18,transition:"transform .2s",display:"inline-block",transform:expanded?"rotate(90deg)":"none"}}>›</span>
        </div>
      </button>

      {expanded&&(
        <div style={{padding:"0 16px 16px"}}>

          {/* Prev obs lembrete */}
          {prevObs&&(
            <div style={{background:"#FFD70012",border:"1px solid #FFD70030",borderRadius:12,padding:"11px 13px",marginBottom:12,display:"flex",gap:8,alignItems:"flex-start"}}>
              <span style={{fontSize:16,flexShrink:0}}>💡</span>
              <div>
                <div style={{fontSize:11,color:"#FFD700",fontWeight:700,marginBottom:3}}>Lembrete do último treino:</div>
                <div style={{fontSize:13,color:"#E6D28A",fontStyle:"italic",lineHeight:1.5}}>{prevObs}</div>
              </div>
            </div>
          )}

          {/* Tips */}
          <div style={{background:"#1A1A2E",borderRadius:12,padding:"11px 13px",marginBottom:12}}>
            <div style={{fontSize:11,color:color,fontWeight:700,letterSpacing:.5,marginBottom:7}}>EXECUÇÃO</div>
            {ex.tips.map((t,i)=>(
              <div key={i} style={{display:"flex",gap:6,marginBottom:4}}>
                <span style={{color:"#444",fontSize:12,flexShrink:0,marginTop:1}}>•</span>
                <span style={{color:"#B0AEBE",fontSize:13,lineHeight:1.55}}>{t}</span>
              </div>
            ))}
            {ex.pyramid&&(
              <div style={{marginTop:8,background:"#A855F712",borderRadius:8,padding:"7px 10px",display:"flex",gap:6,alignItems:"flex-start"}}>
                <span style={{fontSize:13,flexShrink:0}}>🔺</span>
                <span style={{fontSize:12,color:"#C084FC",lineHeight:1.5}}><strong>Pirâmide:</strong> Suba a carga gradativamente e diminua as repetições.</span>
              </div>
            )}
          </div>

          {/* Rest timer */}
          <div style={{background:"#1A1A2E",borderRadius:14,padding:"12px 14px",marginBottom:14}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <div style={{fontSize:11,color:"#666",fontWeight:600}}>DESCANSO</div>
              <div style={{display:"flex",gap:10,fontSize:11,fontWeight:700}}>
                <span style={{color:"#27AE60"}}>🟢 {fmt(minSec)}</span>
                <span style={{color:"#A855F7"}}>🔴 {fmt(maxSec)}</span>
              </div>
            </div>

            {/* Progress bar */}
            <div style={{background:"#0C0C14",borderRadius:100,height:6,overflow:"hidden",marginBottom:10,position:"relative"}}>
              {/* Min marker */}
              <div style={{position:"absolute",top:0,bottom:0,left:`${(minSec/maxSec)*100}%`,width:2,background:"#27AE60",zIndex:2}}/>
              {/* Fill */}
              <div style={{width:`${progressPct}%`,height:"100%",background:progressColor,borderRadius:100,transition:"width .5s linear, background .3s"}}/>
            </div>

            <div style={{display:"flex",alignItems:"center",gap:14}}>
              <div style={{fontWeight:900,fontSize:36,fontVariantNumeric:"tabular-nums",letterSpacing:1,color:timerColor,minWidth:76,transition:"color .4s"}}>
                {fmt(restSec)}
              </div>
              <div style={{display:"flex",gap:8}}>
                <button onClick={restRunning?stopRest:startRest}
                  style={{background:restRunning?"#1E1E30":color,color:restRunning?"#A855F7":"#fff",borderRadius:10,width:42,height:42,display:"flex",alignItems:"center",justifyContent:"center",fontSize:17,border:restRunning?"1px solid #A855F740":"none"}}>
                  {restRunning?"⏹":"▶"}
                </button>
              </div>
              <div style={{flex:1,textAlign:"right"}}>
                {!restRunning&&restSec===0&&<span style={{fontSize:12,color:"#555"}}>Pressione ▶</span>}
                {restRunning&&!reachedMin&&<span style={{fontSize:12,color:"#F0A500",fontWeight:600}}>Descansando…</span>}
                {restRunning&&reachedMin&&!reachedMax&&<span style={{fontSize:12,color:"#27AE60",fontWeight:700}}>✓ Pode começar!</span>}
                {reachedMax&&<span style={{fontSize:12,color:"#A855F7",fontWeight:700}}>⚠ Tempo máximo!</span>}
              </div>
            </div>
          </div>

          {/* Sets */}
          <div style={{marginBottom:14}}>
            <div style={{display:"grid",gridTemplateColumns:"34px 1fr 1fr",gap:6,marginBottom:6,padding:"0 2px"}}>
              {["#","Kg","Reps"].map(h=><div key={h} style={{textAlign:"center",fontSize:11,color:"#555",fontWeight:700}}>{h}</div>)}
            </div>
            {sets.map((s,i)=>{
              const prev=lastData?.sets?.[i];
              return(
                <div key={i} style={{marginBottom:10}}>
                  {prev&&(prev.kg||prev.reps)&&(
                    <div style={{textAlign:"center",fontSize:11,color:color+"80",marginBottom:3,fontStyle:"italic"}}>
                      Último: {prev.kg||"—"}kg × {prev.reps||"—"} reps
                    </div>
                  )}
                  <div style={{display:"grid",gridTemplateColumns:"34px 1fr 1fr",gap:6,background:"#1E1E30",borderRadius:12,padding:"8px 4px"}}>
                    <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:2}}>
                      <span style={{fontSize:12,fontWeight:800,color:"#555"}}>{i+1}</span>
                      {ex.sets[i]?.label&&<span style={{fontSize:9,color:color,fontWeight:700,textAlign:"center",lineHeight:1}}>{ex.sets[i].label}</span>}
                    </div>
                    <input type="number" inputMode="decimal" placeholder="kg" value={s.kg} onChange={e=>updSet(i,"kg",e.target.value)}
                      style={{background:"#13131F",borderRadius:8,padding:"9px 6px",textAlign:"center",fontWeight:700,fontSize:15,width:"100%",border:"1px solid #2A2A40"}}/>
                    <input type="number" inputMode="numeric" placeholder={ex.sets[i]?.reps||"reps"} value={s.reps} onChange={e=>updSet(i,"reps",e.target.value)}
                      style={{background:"#13131F",borderRadius:8,padding:"9px 6px",textAlign:"center",fontWeight:700,fontSize:15,width:"100%",border:"1px solid #2A2A40"}}/>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Obs */}
          <div style={{background:"#1A1A2E",border:"1px solid #2A2A40",borderRadius:14,padding:"12px 14px",marginBottom:14}}>
            <div style={{display:"flex",gap:7,alignItems:"center",marginBottom:8}}>
              <span style={{fontSize:15}}>📝</span>
              <span style={{fontSize:12,fontWeight:700,color:"#F0A500"}}>Observações para o próximo treino:</span>
            </div>
            <textarea placeholder="Ex: Aumentar carga na próxima sessão..." value={obs} onChange={e=>{setObs(e.target.value);onUpdateLog(sets,e.target.value);}}
              style={{width:"100%",background:"#13131F",border:"1px solid #2A2A40",borderRadius:10,padding:"10px 12px",fontSize:14,color:"#F2F0FA",resize:"none",minHeight:70,lineHeight:1.55}}/>
            <div style={{fontSize:11,color:"#666",marginTop:6}}>💡 Aparecerá como lembrete no próximo treino</div>
          </div>

          {/* Done btn */}
          {!done&&(
            <button onClick={onDone} style={{width:"100%",background:color,color:"#fff",borderRadius:14,padding:"14px",fontWeight:700,fontSize:15,border:"none"}}>
              ✓ Concluir Exercício
            </button>
          )}
          {done&&<div style={{textAlign:"center",padding:"10px 0",color:color,fontWeight:700,fontSize:14}}>✓ Exercício Concluído</div>}
        </div>
      )}
    </div>
  );
}

function Label({children}){
  return <div style={{fontSize:11,fontWeight:700,color:"#555",letterSpacing:1,textTransform:"uppercase",marginBottom:10}}>{children}</div>;
}
function getLastSession(data,key){
  const keys=Object.keys(data).filter(k=>k.startsWith(`session_${key}_`)).sort().reverse();
  return keys.length?data[keys[0]]:null;
}
function formatDate(iso){
  if(!iso)return"";
  return new Date(iso).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"});
}
function formatDateLong(iso){
  if(!iso)return"";
  return new Date(iso).toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"});
}
function calcStreak(sessionKeys,data){
  if(!sessionKeys.length)return 0;
  const dates=[...new Set(sessionKeys.map(k=>{
    const ts=parseInt(k.split("_")[2]);
    return isNaN(ts)?null:new Date(ts).toDateString();
  }).filter(Boolean))].sort().reverse();
  let streak=0;
  const today=new Date();today.setHours(0,0,0,0);
  for(let i=0;i<dates.length;i++){
    const d=new Date(dates[i]);d.setHours(0,0,0,0);
    const diff=Math.round((today-d)/86400000);
    if(diff===i||diff===i+1)streak++;
    else break;
  }
  return streak;
}
