/* Bellavista — خطة التصوير: ترتيب اللقطات لكل مساحة + مسار فيديو ون شوت */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var AR = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); }

  // camera positions inside a generic room (300x200, door bottom-left, window top)
  // [x, y, direction in degrees (0 = right, 90 = down)]
  var POS = {
    c1:    [282, 182, -150],   // far corner opposite the door: widest shot
    c2:    [18, 18, 35],       // second corner
    door:  [52, 186, -70],     // standing in the doorway
    front: [150, 188, -90],    // straight-on from the middle of a wall
    side:  [282, 100, 180],    // from the side wall
    detail:[210, 40, -90],     // close-up detail
    outv:  [150, -22, -90],    // outside (balcony / roof / pool) looking at the view
    outin: [250, -60, 140]     // outside looking back into the room
  };

  var SPACES = [
    { id:'ext', name:'الواجهة والمدخل', max:1, shots:[
      ['c1', 'الواجهة كاملة من زاوية ٤٥°', 'ابعد لين تدخل البيت كله، الكاميرا مستوية على ارتفاع الصدر.'],
      ['front', 'الواجهة من الأمام مستقيمة', 'قف في النص بالضبط، الخطوط العمودية لازم تكون مستقيمة.'],
      ['door', 'البوابة / باب المدخل', 'لقطة ترحيبية، افتح الباب إذا الداخل مرتب.'],
      ['detail', 'تفصيلة (لوحة الاسم، فانوس، نبتة)', 'قرّب على ١٨mm أو أكثر.']
    ], video:['ابدأ من برّا البوابة وامشِ لها ببطء', 6] },
    { id:'majlis', name:'المجلس', max:2, shots:[
      ['c1', 'من الزاوية المقابلة للباب (أوسع لقطة)', 'هذي أهم صورة. ظهرك على الزاوية، الكاميرا بالعرض.'],
      ['c2', 'من الزاوية الثانية', 'تبيّن الجهة اللي ما طلعت في الأولى.'],
      ['door', 'من الباب للداخل', 'نفس إحساس الضيف وهو داخل.'],
      ['detail', 'تفاصيل (الدلة، الإضاءة، الديكور)', 'صورة قريبة بخلفية مغبشة شوي.']
    ], video:['ادخل من باب المجلس ولف ببطء من اليمين لليسار', 8] },
    { id:'living', name:'الصالة', max:2, shots:[
      ['c1', 'من الزاوية البعيدة (أوسع لقطة)', 'خلي الشبابيك تطلع في الصورة، الـ HDR بيصلحها.'],
      ['c2', 'من الزاوية الثانية', ''],
      ['front', 'مستقيمة على الجلسة / التلفزيون', 'مركز الكادر على الكنب.'],
      ['detail', 'تفصيلة ديكور', '']
    ], video:['امشِ في نص الصالة للأمام ببطء', 7] },
    { id:'kitchen', name:'المطبخ', max:1, shots:[
      ['c1', 'من الزاوية (يبين الكاونتر كله)', 'نظّف السطح قبل التصوير.'],
      ['front', 'مستقيمة على الكاونتر', 'الكاميرا مستوية تماماً، الخطوط لازم تكون متوازية.'],
      ['detail', 'تفاصيل (قهوة، فواكه، أدوات)', '']
    ], video:['مرّ قدام الكاونتر بشكل جانبي (حركة سلايد)', 6] },
    { id:'bed', name:'غرفة نوم', max:6, shots:[
      ['c1', 'من الزاوية المقابلة للسرير', 'السرير مرتب، المخدات مصفوفة، الإضاءة كلها شغالة.'],
      ['door', 'من جنب الباب', ''],
      ['side', 'من جنب السرير على الشباك / الإطلالة', 'إذا في إطلالة حلوة.'],
      ['detail', 'تفاصيل (المخدات، الأباجورة)', '']
    ], video:['ادخل من الباب وتوقف ثانيتين على السرير', 6] },
    { id:'bath', name:'حمّام', max:6, shots:[
      ['door', 'من الباب', 'نزّل الكاميرا شوي، وانتبه ما تطلع في المراية.'],
      ['detail', 'المغسلة / الدش', 'المناشف مطوية، الغطاء مسكّر.']
    ], video:['لقطة قصيرة من الباب بدون دخول', 3] },
    { id:'pool', name:'المسبح / الحوش', max:1, shots:[
      ['c1', 'من الزاوية العالية', 'إذا تقدر تطلع على كرسي أو درج يكون أحسن.'],
      ['front', 'على مستوى الماء', 'الكاميرا قريبة من الأرض تعطي انعكاس حلو.'],
      ['side', 'الجلسة الخارجية', ''],
      ['detail', 'تفصيلة (مناشف، إضاءة، نباتات)', '']
    ], video:['امشِ بجنب المسبح ببطء والكاميرا منخفضة شوي', 8] },
    { id:'roof', name:'السطح / الإطلالة', max:1, shots:[
      ['c1', 'الإطلالة الأوسع', 'أحسن وقت: الساعة الذهبية قبل الغروب.'],
      ['side', 'الجلسة مع الإطلالة', '']
    ], video:['اطلع وافتح على الإطلالة، وارفع الكاميرا ببطء', 6] }
  ];


  var HOTEL = [
    { id:'h_ext', name:'الواجهة والمدخل', max:1, shots:[
      ['c1', 'الواجهة كاملة من زاوية ٤٥°', 'أحسن وقت: الصبح بدري أو قبل الغروب. الأنوار كلها شغالة.'],
      ['front', 'المدخل والبوابة مستقيمة', 'الخطوط العمودية مستقيمة، والكاميرا على ارتفاع الصدر.'],
      ['detail', 'اللوحة / الشعار / الفوانيس', '']
    ], video:['ابدأ برّا وامشِ للمدخل ببطء', 6] },
    { id:'h_lobby', name:'اللوبي والاستقبال', max:1, shots:[
      ['c1', 'اللوبي كامل من الزاوية', 'يبين الجلسة والاستقبال مع بعض.'],
      ['front', 'مكتب الاستقبال مستقيم', 'خلّ المكتب نظيف، وإذا في موظف يكون مبتسم أو بدون أحد.'],
      ['detail', 'تفاصيل الضيافة (قهوة، تمر، ورد)', '']
    ], video:['ادخل من الباب للاستقبال ولف على الجلسة', 7] },
    { id:'h_master', name:'Master Room (الجناح الرئيسي)', max:4, shots:[
      ['c1', 'أوسع لقطة من الزاوية المقابلة للسرير', 'تبين السرير والجلسة والشباك في صورة وحدة. هذي صورة الغلاف.'],
      ['front', 'السرير مستقيم من النص (متماثل)', 'الكاميرا بنص السرير بالضبط، والأباجورتين متساويات.'],
      ['door', 'من الباب: أول ما يدخل الضيف', ''],
      ['c2', 'منطقة الجلوس / التسريحة', 'إذا الجناح فيه صالة صغيرة.'],
      ['side', 'حمام الجناح من بابه', 'لازم صورة للحمام، الجناح ينباع بالحمام.'],
      ['detail', 'تفاصيل فخمة: الروب، المناشف، الأمنيتيز', '']
    ], video:['ادخل الجناح ببطء، توقف على السرير، ولف على الجلسة والحمام', 10] },
    { id:'h_double', name:'غرفة سرير مزدوج (Double)', max:6, shots:[
      ['c1', 'من الزاوية: السرير وكامل الغرفة', ''],
      ['front', 'السرير مستقيم ومتماثل', 'المخدات مصفوفة، والغطاء مشدود بدون كرمشة.'],
      ['detail', 'المخدات / الشوكولاتة / المناشف على السرير', '']
    ], video:['ادخل وتوقف ثانيتين على السرير', 5] },
    { id:'h_single', name:'غرفة سرير مفرد (Single / Twin)', max:6, shots:[
      ['c1', 'من الزاوية: يبين السريرين أو السرير المفرد كامل', 'إذا Twin، لازم يبينون السريرين مع بعض.'],
      ['front', 'مستقيمة من النص بين السريرين', 'الكومودينو بالنص يكون مركز الصورة.'],
      ['detail', 'تفصيلة (الأباجورة، الكومودينو)', '']
    ], video:['ادخل ولف من سرير للثاني', 5] },
    { id:'h_triple', name:'غرفة ثلاثية (Triple)', max:6, shots:[
      ['c1', 'أوسع لقطة لازم تبين الثلاث أسرّة', 'أهم شي الزبون يشوف ٣ أسرّة واضحة. صوّر من أبعد زاوية، وعلى 10-18mm إذا عندك.'],
      ['door', 'من الباب', ''],
      ['detail', 'تفصيلة', '']
    ], video:['ادخل ولف ببطء لين تبين الثلاث أسرّة', 6] },
    { id:'h_balcony', name:'غرفة مع بلكونة', max:6, out:'بلكونة', shots:[
      ['c1', 'الغرفة مع باب البلكونة مفتوح', 'افتح الستارة والباب، الـ HDR يخلي برّا وداخل واضحين.'],
      ['front', 'من داخل الغرفة على البلكونة (برواز)', 'باب البلكونة يصير برواز للمنظر.'],
      ['outv', 'من البلكونة: المنظر', ''],
      ['outin', 'جلسة البلكونة', 'حط فنجالين قهوة أو كتاب على الطاولة.']
    ], video:['امشِ من السرير لباب البلكونة واطلع للمنظر', 8] },
    { id:'h_roof', name:'غرفة مع روف (سطح خاص)', max:4, out:'روف / سطح', shots:[
      ['c1', 'الغرفة من الداخل', ''],
      ['door', 'الدرج أو الباب اللي يوصل للروف', 'يبين للضيف إن الروف خاص بالغرفة.'],
      ['outv', 'الروف كامل بالجلسة', 'أحسن وقت: الساعة الذهبية قبل الغروب، أو بالليل مع الإضاءة.'],
      ['outin', 'من الروف على الغرفة / الإطلالة', '']
    ], video:['اطلع من الغرفة للروف، وافتح على المنظر وارفع الكاميرا ببطء', 9] },
    { id:'h_pool', name:'غرفة مع مسبح خاص', max:4, out:'مسبح', shots:[
      ['c1', 'الغرفة من الداخل مع الزجاج على المسبح', ''],
      ['front', 'من داخل الغرفة على المسبح', 'الباب الزجاجي مفتوح.'],
      ['outin', 'من طرف المسبح على الغرفة', 'أحلى لقطة وقت المغرب: أنوار الغرفة شغالة والسما زرقا.'],
      ['outv', 'المسبح على مستوى الماء', 'الكاميرا قريبة من الماء عشان الانعكاس.'],
      ['detail', 'مناشف ملفوفة / ورد على الماء', '']
    ], video:['امشِ من السرير للباب الزجاجي وطلع على المسبح ولف بجنبه', 10] },
    { id:'h_mountain', name:'غرفة إطلالة جبلية', max:6, out:'الإطلالة', shots:[
      ['c1', 'الغرفة مع الشباك والجبل باين', 'لازم الجبل يبين واضح من الشباك. هذا شغل الـ HDR.'],
      ['front', 'من السرير على الشباك (الإطلالة من عين الضيف)', 'صوّر من مكان الضيف وهو جالس على السرير.'],
      ['outv', 'الإطلالة الجبلية لحالها', 'الصبح أو الغروب يعطي ظلال حلوة على الجبل.'],
      ['detail', 'فنجان قهوة قدام الشباك والجبل', '']
    ], video:['ادخل وامشِ للشباك ببطء لين يملأ الجبل الكادر', 7] },
    { id:'h_street', name:'غرفة إطلالة على الشارع', max:6, out:'الشارع', shots:[
      ['c1', 'الغرفة مع الشباك', 'صوّر وقت قلة الزحمة، أو بالليل مع أنوار الشارع.'],
      ['front', 'من داخل الغرفة على الشارع', 'إذا الشارع مو حلو، خلّ الستارة الخفيفة نص مسكرة.'],
      ['outv', 'المنظر من الشباك', 'بالليل أحلى: أنوار المدينة.'],
      ['detail', 'تفصيلة', '']
    ], video:['امشِ للشباك وتوقف على منظر الشارع', 5] },
    { id:'h_rest', name:'المطعم / الفطور', max:1, shots:[
      ['c1', 'المطعم كامل', 'الطاولات مرتبة، والإضاءة كلها شغالة.'],
      ['front', 'البوفيه أو طاولة الفطور', ''],
      ['detail', 'أطباق الفطور من قريب', 'من فوق أو بزاوية ٤٥°.']
    ], video:['مرّ جنب البوفيه بحركة جانبية', 6] },
    { id:'h_pool_c', name:'المسبح العام', max:1, shots:[
      ['c1', 'من الزاوية العالية', ''],
      ['front', 'على مستوى الماء', ''],
      ['detail', 'الكراسي والمناشف', '']
    ], video:['امشِ بجنب المسبح والكاميرا منخفضة شوي', 7] },
    { id:'h_corr', name:'الممرات', max:1, shots:[
      ['front', 'الممر مستقيم من النص', 'الخطوط تتلاقى بالنص، شكلها فخم.']
    ], video:['امشِ في نص الممر للأمام', 4] }
  ];
  var HOTEL_DEFAULT = ['h_ext','h_lobby','h_master','h_double','h_balcony','h_mountain'];

  function roomSvg(shots, outName) {
    var cones = '', dots = '';
    shots.forEach(function (s, i) {
      var p = POS[s[0]], a = p[2] * Math.PI / 180, L = 90, w = 0.5;
      var x1 = p[0] + L * Math.cos(a - w), y1 = p[1] + L * Math.sin(a - w);
      var x2 = p[0] + L * Math.cos(a + w), y2 = p[1] + L * Math.sin(a + w);
      cones += '<polygon points="' + p[0] + ',' + p[1] + ' ' + x1.toFixed(0) + ',' + y1.toFixed(0) + ' ' + x2.toFixed(0) + ',' + y2.toFixed(0) + '" fill="#C9A54C" fill-opacity=".18" stroke="#C9A54C" stroke-opacity=".5"/>';
      dots += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="11" fill="#6B1E2B"/><text x="' + p[0] + '" y="' + (p[1] + 4) + '" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">' + ar(i + 1) + '</text>';
    });
    var hasOut = shots.some(function (s) { return /^out/.test(s[0]); });
    var outZone = hasOut ? '<rect x="40" y="-100" width="220" height="88" rx="6" fill="#E8F1E4" stroke="#8fae86" stroke-dasharray="5 4"/><text x="150" y="-84" text-anchor="middle" font-size="11" fill="#4f6e47">' + esc(outName || 'برّا') + '</text>' : '';
    return '<svg viewBox="' + (hasOut ? '-10 -110 320 324' : '-10 -14 320 228') + '" class="room" role="img" aria-label="مخطط أماكن التصوير">' + outZone +
      '<rect x="0" y="0" width="300" height="200" rx="4" fill="#FBF7F0" stroke="#2A1A1D" stroke-width="3"/>' +
      '<line x1="100" y1="0" x2="200" y2="0" stroke="#7fb3d5" stroke-width="6"/><text x="150" y="-4" text-anchor="middle" font-size="10" fill="#4d7fa0">شبّاك</text>' +
      '<line x1="30" y1="200" x2="76" y2="200" stroke="#FBF7F0" stroke-width="6"/><path d="M30 200 A46 46 0 0 1 76 154" fill="none" stroke="#7A6A66" stroke-dasharray="3 3"/><text x="53" y="212" text-anchor="middle" font-size="10" fill="#7A6A66">باب</text>' +
      cones + dots + '</svg>';
  }

  function flowSvg(steps) {
    var W = 300, perRow = 3, gapX = 100, gapY = 70, out = '', h = Math.ceil(steps.length / perRow) * gapY + 10;
    var pts = steps.map(function (s, i) {
      var row = Math.floor(i / perRow), col = i % perRow;
      if (row % 2 === 1) col = perRow - 1 - col; // snake path
      return [W - 50 - col * gapX, 35 + row * gapY];  // RTL: start from the right
    });
    for (var i = 0; i < pts.length - 1; i++) out += '<line x1="' + pts[i][0] + '" y1="' + pts[i][1] + '" x2="' + pts[i+1][0] + '" y2="' + pts[i+1][1] + '" stroke="#C9A54C" stroke-width="3" marker-end="url(#ah)"/>';
    pts.forEach(function (p, i) {
      out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="16" fill="' + (i === 0 ? '#3E7B4F' : i === pts.length - 1 ? '#2A1A1D' : '#6B1E2B') + '"/>' +
        '<text x="' + p[0] + '" y="' + (p[1] + 5) + '" text-anchor="middle" font-size="13" fill="#fff" font-weight="700">' + ar(i + 1) + '</text>' +
        '<text x="' + p[0] + '" y="' + (p[1] + 32) + '" text-anchor="middle" font-size="11" fill="#2A1A1D">' + esc(steps[i].short) + '</text>';
    });
    return '<svg viewBox="0 0 ' + W + ' ' + h + '" class="flow" role="img" aria-label="مسار الفيديو"><defs><marker id="ah" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#C9A54C"/></marker></defs>' + out + '</svg>';
  }

  var kind = 'villa';
  function list() { return kind === 'hotel' ? HOTEL : SPACES; }
  function render() {
    var box = $('planSpaces'), html = '', def = kind === 'hotel' ? HOTEL_DEFAULT : ['ext','majlis','living','kitchen','bed','bath'];
    html += '<div class="row" style="margin-bottom:10px"><button type="button" class="btn sm ' + (kind === 'villa' ? 'primary' : 'ghost') + '" data-kind="villa">🏠 فيلا / بيت</button><button type="button" class="btn sm ' + (kind === 'hotel' ? 'primary' : 'ghost') + '" data-kind="hotel">🏨 فندق / نُزل</button></div>';
    if (kind === 'hotel') html += '<p class="small" style="margin:0 0 6px">اختر أنواع الغرف الموجودة، وكم غرفة من كل نوع تبي تصورها.</p>';
    list().forEach(function (s) {
      html += '<div class="sp"><label><input type="checkbox" data-sp="' + s.id + '"' + (def.indexOf(s.id) >= 0 ? ' checked' : '') + '> ' + esc(s.name) + '</label>' +
        (s.max > 1 ? '<select data-cnt="' + s.id + '">' + [1,2,3,4,5,6].slice(0, s.max).map(function (n) { return '<option value="' + n + '"' + (n === (s.id === 'bed' ? 2 : 1) ? ' selected' : '') + '>' + ar(n) + '</option>'; }).join('') + '</select>' : '') + '</div>';
    });
    box.innerHTML = html;
    box.querySelectorAll('[data-kind]').forEach(function (b) { b.onclick = function () { kind = b.dataset.kind; render(); $('planOut').innerHTML = '<p class="small">الخطة بتطلع هنا.</p>'; }; });
  }

  function build() {
    var chosen = [];
    list().forEach(function (s) {
      var cb = document.querySelector('[data-sp="' + s.id + '"]');
      if (!cb || !cb.checked) return;
      var sel = document.querySelector('[data-cnt="' + s.id + '"]'), n = sel ? +sel.value : 1;
      for (var i = 1; i <= n; i++) chosen.push({ sp:s, title: s.name + (n > 1 ? ' ' + ar(i) : '') });
    });
    if (!chosen.length) { $('planOut').innerHTML = '<p class="small">اختر مساحة وحدة على الأقل.</p>'; return; }
    var total = 0, photoHtml = '<h3>١. ترتيب الصور</h3><p class="small">رقم كل لقطة في القائمة هو نفس رقمها في الرسمة، والمثلث الذهبي هو اتجاه الكاميرا. كل لقطة = تصوير HDR (عدة إضاءات).</p>';
    chosen.forEach(function (c, idx) {
      total += c.sp.shots.length;
      photoHtml += '<div class="room-card"><h4>' + ar(idx + 1) + '. ' + esc(c.title) + ' <span class="small">(' + ar(c.sp.shots.length) + ' صور)</span></h4>' + roomSvg(c.sp.shots, c.sp.out) + '<ol>' +
        c.sp.shots.map(function (sh) { return '<li><b>' + esc(sh[1]) + '</b>' + (sh[2] ? '<br><span class="small">' + esc(sh[2]) + '</span>' : '') + '</li>'; }).join('') + '</ol></div>';
    });
    photoHtml = '<div class="status ok">المجموع: ' + ar(total) + ' صورة، تقريباً ' + ar(Math.round(total * 1.5)) + ' دقيقة تصوير.</div>' + photoHtml;

    // one-shot video route, in walking order
    var steps = [{ short:'البداية', text:'ابدأ برّا، الكاميرا ثابتة ٣ ثواني على الواجهة', sec:3 }];
    var seen = {};
    chosen.forEach(function (c) {
      var key = c.sp.id + c.title;
      if (seen[key]) return; seen[key] = 1;
      steps.push({ short: c.title.length > 11 ? c.title.slice(0, 11) + '…' : c.title, text: esc(c.title) + ': ' + esc(c.sp.video[0]), sec: c.sp.video[1] });
    });
    steps.push({ short:'النهاية', text:'ارجع للمدخل أو اطلع برّا، ووقف ٣ ثواني على آخر منظر (أو ابعد للخلف ببطء)', sec:3 });
    var secs = steps.reduce(function (a, s) { return a + s.sec; }, 0);
    var vid = '<h3>٢. فيديو ون شوت (لقطة وحدة بدون قص)</h3>' +
      '<div class="status">المدة التقريبية: ' + ar(secs) + ' ثانية (حوالي ' + ar(Math.max(1, Math.round(secs / 60))) + ' دقيقة). امشِ أبطأ إذا تبيه أطول.</div>' +
      flowSvg(steps) + '<ol class="route">' + steps.map(function (s) { return '<li>' + s.text + ' <span class="small">(' + ar(s.sec) + ' ث)</span></li>'; }).join('') + '</ol>' +
      '<h4>قبل لا تبدأ الفيديو</h4><ul class="tips">' +
      '<li>امشِ المسار مرة وحدة بدون تصوير، وافتح كل الأبواب وشغّل كل الأنوار.</li>' +
      '<li>صوّر ٤K و٣٠ إطار، وقفّل الإضاءة والتركيز (AE/AF Lock) قبل ما تمشي.</li>' +
      '<li>استخدم جيمبال أو ثبّت الجوال بيدينك قريب من صدرك، وامشِ بخطوات صغيرة وركبك مثنية شوي (مشية النينجا).</li>' +
      '<li>السرعة بطيئة جداً، تقريباً نص سرعة المشي العادية. اللف يكون بالجسم كله، مو بالرسغ.</li>' +
      '<li>الكاميرا دايماً مستوية، لا تطالع السقف ولا الأرض، وابعد عن المرايات.</li>' +
      '<li>أول ٣ ثواني وآخر ٣ ثواني ثابتة، عشان يسهل القص والموسيقى.</li></ul>';
    $('planOut').innerHTML = photoHtml + vid;
    $('planOut').scrollIntoView({ behavior:'smooth', block:'start' });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!$('planSpaces')) return;
    render();
    $('planBuild').onclick = build;
  });
})();
