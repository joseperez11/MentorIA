const questions = [
  {"q":"Cuando aprendes algo nuevo, prefieres:","opts":[["Ver diagramas o imágenes.","V"],["Escuchar explicaciones o grabaciones.","A"],["Leer instrucciones o apuntes.","R"],["Practicarlo tú mismo.","K"]]},
  {"q":"Si te dan direcciones para llegar a un sitio:","opts":[["Prefieres un mapa.","V"],["Quieres que te las expliquen oralmente.","A"],["Te gusta leerlas escritas.","R"],["Prefieres ir y descubrirlo tú mismo.","K"]]},
  {"q":"Para recordar algo importante:","opts":[["Visualizas una imagen mental.","V"],["Lo repites en voz alta.","A"],["Lo escribes o lees.","R"],["Lo relacionas con una experiencia.","K"]]},
  {"q":"En una clase o charla, te concentras más cuando:","opts":[["Usan gráficos o videos.","V"],["El expositor tiene buena voz o tono.","A"],["Puedes leer el material.","R"],["Puedes participar activamente.","K"]]},
  {"q":"Cuando estudias para un examen, prefieres:","opts":[["Revisar mapas mentales o diagramas.","V"],["Escuchar tus notas grabadas.","A"],["Leer tus apuntes o libros.","R"],["Hacer ejercicios o ejemplos prácticos.","K"]]},
  {"q":"Cuando conoces a alguien nuevo, recuerdas mejor:","opts":[["Su rostro.","V"],["Su voz.","A"],["Su nombre escrito.","R"],["La situación en la que lo conociste.","K"]]},
  {"q":"Cuando aprendes a usar una nueva app o programa:","opts":[["Miras tutoriales en video.","V"],["Escuchas explicaciones.","A"],["Lees las instrucciones.","R"],["Empiezas a probarlo.","K"]]},
  {"q":"Cuando lees una historia, prefieres:","opts":[["Imaginártela como una película.","V"],["Escuchar la narración.","A"],["Leer los diálogos.","R"],["Imaginarte dentro de la acción.","K"]]},
  {"q":"En un grupo de estudio, prefieres:","opts":[["Ver presentaciones visuales.","V"],["Discutir el tema.","A"],["Leer documentos compartidos.","R"],["Realizar prácticas o juegos.","K"]]},
  {"q":"Si compras un dispositivo nuevo:","opts":[["Miras imágenes del producto.","V"],["Pides que te lo expliquen.","A"],["Lees el manual.","R"],["Lo pruebas directamente.","K"]]},
  {"q":"Para relajarte prefieres:","opts":[["Ver paisajes o arte.","V"],["Escuchar música.","A"],["Leer algo interesante.","R"],["Hacer actividad física.","K"]]},
  {"q":"Cuando aprendes un deporte nuevo:","opts":[["Ves cómo lo hacen los demás.","V"],["Escuchas instrucciones.","A"],["Lees las reglas.","R"],["Lo practicas enseguida.","K"]]},
  {"q":"Cuando te explican algo complejo:","opts":[["Te ayudan los esquemas o dibujos.","V"],["Prefieres que te lo digan con palabras.","A"],["Necesitas leer la explicación.","R"],["Quieres ver un ejemplo práctico.","K"]]},
  {"q":"En tus apuntes, sueles usar:","opts":[["Colores, mapas mentales o gráficos.","V"],["Grabaciones o resúmenes hablados.","A"],["Textos y resúmenes escritos.","R"],["Ejemplos o esquemas de actividades.","K"]]},
  {"q":"Cuando visitas un museo o exposición:","opts":[["Disfrutas observando las obras.","V"],["Escuchas las explicaciones del guía.","A"],["Lees las descripciones.","R"],["Interactúas con las exhibiciones.","K"]]},
  {"q":"Si tienes que aprender una nueva habilidad:","opts":[["Miras cómo se hace.","V"],["Escuchas a alguien explicarlo.","A"],["Lees sobre el tema.","R"],["Lo haces tú mismo.","K"]]}
];

let state = {
  name: '',
  index:0,
  answers: Array(questions.length).fill(null)
};

const startScreen = document.getElementById('start-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');
const thanksScreen = document.getElementById('thanks-screen');

const startBtn = document.getElementById('start-btn');
const nextBtn = document.getElementById('next-btn');
const prevBtn = document.getElementById('prev-btn');
const restartBtn = document.getElementById('restart-btn');
const toThanksBtn = document.getElementById('to-thanks');
const downloadPdfBtn = document.getElementById('download-pdf');

const nameInput = document.getElementById('participant-name');
const questionArea = document.getElementById('question-area');
const questionCount = document.getElementById('question-count');
const progress = document.getElementById('progress');
const percentagesDiv = document.getElementById('percentages');
const dominantDiv = document.getElementById('dominant');

let chart = null;

function show(el){ el.classList.remove('hidden'); }
function hide(el){ el.classList.add('hidden'); }

startBtn.addEventListener('click', ()=>{
  const name = nameInput.value.trim();
  if(!name){ alert('Por favor ingresa tu nombre'); return; }
  state.name = name;
  hide(startScreen); show(quizScreen);
  renderQuestion();
});

nextBtn.addEventListener('click', ()=>{
  if(state.answers[state.index]===null){ alert('Por favor selecciona una opción'); return; }
  if(state.index < questions.length-1){ state.index++; renderQuestion(); }
  else { finishQuiz(); }
});
prevBtn.addEventListener('click', ()=>{
  if(state.index>0){ state.index--; renderQuestion(); }
});

restartBtn.addEventListener('click', ()=>{
  location.reload();
});
toThanksBtn.addEventListener('click', ()=>{
  hide(resultScreen); show(thanksScreen);
});

downloadPdfBtn.addEventListener('click', ()=> generatePDF());

function renderQuestion(){
  const q = questions[state.index];
  questionCount.textContent = `Pregunta ${state.index+1} / ${questions.length}`;
  progress.value = state.index+1;
  questionArea.innerHTML = '';
  const title = document.createElement('h3');
  title.textContent = q.q;
  questionArea.appendChild(title);
  q.opts.forEach((opt, i)=>{
    const btn = document.createElement('div');
    btn.className='option';
    btn.innerHTML = `<label><input type="radio" name="opt" value="${opt[1]}" ${state.answers[state.index]===opt[1]?'checked':''}> ${opt[0]}</label>`;
    btn.addEventListener('click', ()=> {
      state.answers[state.index]=opt[1];
      const radios = btn.querySelectorAll('input[type=radio]');
      if(radios.length) radios[0].checked = true;
    });
    questionArea.appendChild(btn);
  });
}

function finishQuiz(){
  const tally = {V:0,A:0,R:0,K:0};
  state.answers.forEach(a => { if(a) tally[a] = (tally[a]||0)+1; });
  showResults(tally);
  hide(quizScreen); show(resultScreen);
}

function showResults(tally){
  const total = Object.values(tally).reduce((s,n)=>s+n,0);
  const labels = ['Visual','Auditivo','Lectura/Escritura','Kinestésico'];
  const keys = ['V','A','R','K'];
  const data = keys.map(k => tally[k]||0);
  const colors = ['#2196F3','#4CAF50','#FFB300','#F44336'];
  const ctx = document.getElementById('resultChart').getContext('2d');
  if(chart) chart.destroy();
  chart = new Chart(ctx, {
    type:'doughnut',
    data:{
      labels: labels,
      datasets:[{ data: data, backgroundColor: colors }]
    },
    options:{
      plugins:{legend:{position:'bottom'}},
      cutout: '40%',
    }
  });

  percentagesDiv.innerHTML = '';
  keys.forEach((k, idx) => {
    const cnt = tally[k]||0;
    const pct = total? Math.round((cnt/total)*100*10)/10 : 0;
    const row = document.createElement('div');
    row.className='small';
    row.innerHTML = `<strong style="color:${colors[idx]}">${labels[idx]}:</strong> ${cnt} respuestas — ${pct}%`;
    percentagesDiv.appendChild(row);
  });

  let dominantKey = keys[0];
  keys.forEach(k => { if((tally[k]||0) > (tally[dominantKey]||0)) dominantKey = k; });
  const map = {V:'Visual',A:'Auditivo',R:'Lectura/Escritura',K:'Kinestésico'};
  dominantDiv.textContent = `Estilo dominante: ${map[dominantKey]}`;
  dominantDiv.style.display='block';
  dominantDiv.style.marginTop='12px';
  dominantDiv.style.padding='10px';
  dominantDiv.style.borderRadius='8px';
  dominantDiv.style.fontWeight='700';
  dominantDiv.style.background='linear-gradient(90deg,#2196F3,#6ec6ff)';
  dominantDiv.style.color='white';
  const rec = getRecommendation(dominantKey);
  const recEl = document.createElement('p');
  recEl.style.marginTop='12px';
  recEl.textContent = rec;
  percentagesDiv.appendChild(recEl);
  window._report = {name: state.name, tally, total, labels, colors, dominantKey};
}

function getRecommendation(k){
  switch(k){
    case 'V': return 'Recomendación: Aprendes mejor con imágenes, diagramas, esquemas y videos. Usa mapas mentales, colores y recursos visuales.';
    case 'A': return 'Recomendación: Aprendes mejor escuchando. Usa grabaciones, discusiones, explicaciones orales y repite la información en voz alta.';
    case 'R': return 'Recomendación: Prefieres la información en texto. Toma apuntes, haz resúmenes y consulta textos y documentos.';
    case 'K': return 'Recomendación: Aprendes haciendo. Realiza prácticas, experimentos, simulaciones y ejemplos concretos.';
    default: return '';
  }
}

async function generatePDF(){
  const { jsPDF } = window.jspdf;
  const info = window._report || {};
  const doc = new jsPDF('p','pt','a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 40;
  const img = await fetch('logo_cerebro.png').then(r=>r.blob()).then(b=>new Promise((res)=>{ const fr=new FileReader(); fr.onload = ()=>res(fr.result); fr.readAsDataURL(b); }));
  doc.setFontSize(16);
  doc.text('Evaluación de Estilos de Aprendizaje', margin, 60);
  doc.setFontSize(10);
  doc.text('Proyecto académico de SENA TIC', margin, 78);
  if(info.name) doc.text(`Participante: ${info.name}`, margin, 96);
  doc.text(`Fecha: ${new Date().toLocaleDateString()}`, margin, 112);
  doc.addImage(img, 'PNG', pageWidth-140, 30, 100, 100);
  const canvas = document.getElementById('resultChart');
  const chartImg = canvas.toDataURL('image/png',1.0);
  doc.addImage(chartImg, 'PNG', margin, 140, pageWidth - margin*2, 240);
  let y = 400;
  const labels = info.labels || ['Visual','Auditivo','Lectura/Escritura','Kinestésico'];
  const colors = info.colors || ['#2196F3','#4CAF50','#FFB300','#F44336'];
  const tally = info.tally || {V:0,A:0,R:0,K:0};
  const total = info.total || 0;
  doc.setFontSize(12);
  doc.text('Porcentajes:', margin, y);
  y += 16;
  ['V','A','R','K'].forEach((k,idx)=>{
    const cnt = tally[k]||0;
    const pct = total? Math.round((cnt/total)*100*10)/10 : 0;
    doc.setFillColor(colors[idx]);
    doc.rect(margin, y, 10, 10, 'F');
    doc.text(`  ${labels[idx]}: ${cnt} respuestas — ${pct}%`, margin+18, y+9);
    y += 18;
  });
  y += 8;
  const rec = getRecommendation(info.dominantKey || 'V');
  doc.setFontSize(12);
  doc.text('Interpretación y recomendación:', margin, y);
  y += 16;
  const split = doc.splitTextToSize(rec, pageWidth - margin*2);
  doc.text(split, margin, y);
  y += split.length*14 + 24;
  doc.setFontSize(10);
  doc.text('Proyecto académico de SENA TIC', margin, doc.internal.pageSize.getHeight() - 40);
  const nameForFile = info.name ? info.name.replace(/\s+/g,'_') : 'Participante';
  doc.save(`Resultados_de_test_${nameForFile}.pdf`);
}
