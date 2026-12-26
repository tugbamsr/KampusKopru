export type InterviewQuestion = {
  id: string
  category: 'Davranışsal' | 'Teknik / Vaka' | 'Süreç & Takım'
  question: string
  hint: string
  expectedKeywords: string[]
}

export type RoleInterviewBank = {
  roleId: string
  roleTitle: string
  questions: InterviewQuestion[]
}

export type InterviewEvaluation = {
  score: number // 0..100
  starChecks: {
    situation: boolean
    action: boolean
    result: boolean
    metrics: boolean
  }
  matchedKeywords: string[]
  missingKeywords: string[]
  strengths: string[]
  improvements: string[]
}

export type InterviewSessionRecord = {
  id: string
  roleId: string
  roleTitle: string
  questionId: string
  questionText: string
  answer: string
  score: number
  createdAt: string
}

export const ROLE_INTERVIEW_BANKS: RoleInterviewBank[] = [
  {
    roleId: 'product-manager',
    roleTitle: 'Ürün Yöneticisi (Product Manager)',
    questions: [
      {
        id: 'pm-1',
        category: 'Teknik / Vaka',
        question: 'Düşük aktif kullanıcı oranına sahip bir mobil özelliği nasıl teşhis eder ve önceliklendirirsin?',
        hint: 'Metrik kırılımı, kullanıcı görüşmesi, hipotez ve ölçülebilir başarı kriteri belirt.',
        expectedKeywords: ['metrik', 'kullanıcı', 'hipotez', 'öncelik', 'veri', 'test'],
      },
      {
        id: 'pm-2',
        category: 'Davranışsal',
        question: 'Farklı beklentileri olan mühendislik ve tasarım ekipleri arasında nasıl uzlaşı sağladın?',
        hint: 'Kapsam netleştirme, veriyle karar alma ve ortak hedef vurgusu yap.',
        expectedKeywords: ['iletişim', 'öncelik', 'karar', 'ekip', 'sonuç'],
      },
      {
        id: 'pm-3',
        category: 'Süreç & Takım',
        question: 'Bir ürün lansmanı öncesinde hangi riskleri kontrol eder ve geri dönüş planı kurarsın?',
        hint: 'Aşamalı çıkış (rollout), hata izleme ve kullanıcı geri bildirimi ekle.',
        expectedKeywords: ['risk', 'test', 'geri bildirim', 'plan', 'ölçüm'],
      },
    ],
  },
  {
    roleId: 'software-engineer',
    roleTitle: 'Yazılım Mühendisi',
    questions: [
      {
        id: 'se-1',
        category: 'Teknik / Vaka',
        question: 'Yoğun trafik altında yavaşlayan bir API veya veri tabanı sorgusunu nasıl optimize edersin?',
        hint: 'Ölçüm, indeksleme/önbellekleme, darboğaz tespiti ve yük testi adımlarını yaz.',
        expectedKeywords: ['performans', 'önbellek', 'log', 'test', 'analiz', 'veri'],
      },
      {
        id: 'se-2',
        category: 'Davranışsal',
        question: 'Üretim ortamında beklenmedik bir hata çıktığında ilk adımların ve ekip iletişimin nasıl olur?',
        hint: 'Etki analizi, kök neden (RCA) ve tekrarını önleyici otomasyon ekle.',
        expectedKeywords: ['hata', 'kök neden', 'ekip', 'dokümantasyon', 'önlem'],
      },
      {
        id: 'se-3',
        category: 'Süreç & Takım',
        question: 'Kod inceleme (code review) sürecinde okunabilirlik ve teslim hızını nasıl dengelersin?',
        hint: 'Küçük PR disiplini, test kapsamı ve yapıcı geri bildirimden bahset.',
        expectedKeywords: ['test', 'standart', 'geri bildirim', 'bakım', 'kalite'],
      },
    ],
  },
  {
    roleId: 'hr-talent',
    roleTitle: 'İnsan Kaynakları & Yetenek Uzmanı',
    questions: [
      {
        id: 'hr-1',
        category: 'Davranışsal',
        question: 'Yeni mezun aday değerlendirmesinde özgeçmiş ötesinde hangi sinyallere bakarsın?',
        hint: 'Öğrenme hızı, proje sahipliği ve yapılandırılmış mülakat kriterlerini belirt.',
        expectedKeywords: ['mülakat', 'kriter', 'deneyim', 'iletişim', 'ölçüm'],
      },
      {
        id: 'hr-2',
        category: 'Süreç & Takım',
        question: 'İşe alım sürecinde aday deneyimini ve geri dönüş süresini nasıl iyileştirirsin?',
        hint: 'Aşama şeffaflığı, ATS takibi ve adil değerlendirme matrisi ekle.',
        expectedKeywords: ['süreç', 'geri bildirim', 'aday', 'veri', 'plan'],
      },
      {
        id: 'hr-3',
        category: 'Teknik / Vaka',
        question: 'Teknik bir pozisyonda işe alım yöneticisiyle kriterler uyuşmazsa nasıl ilerlersin?',
        hint: 'Rol tanımı kalibrasyonu, zorunlu/tercihli beceri ayrımı ve veri paylaşımı yap.',
        expectedKeywords: ['hedef', 'uzlaşı', 'veri', 'rol', 'sonuç'],
      },
    ],
  },
  {
    roleId: 'production-planner',
    roleTitle: 'Üretim & Süreç Planlama Mühendisi',
    questions: [
      {
        id: 'pp-1',
        category: 'Teknik / Vaka',
        question: 'Hat duruşu veya tedarik gecikmesinde üretim planını nasıl revize edersin?',
        hint: 'Kritik iş emri önceliği, stok tamponu ve vardiya koordinasyonunu açıkla.',
        expectedKeywords: ['plan', 'kapasite', 'tedarik', 'öncelik', 'veri'],
      },
      {
        id: 'pp-2',
        category: 'Süreç & Takım',
        question: 'Saha operatörleriyle birlikte yalın iyileştirme (kaizen) önerisini nasıl hayata geçirirsin?',
        hint: 'Gemba gözlemi, darboğaz ölçümü ve pilot uygulama adımını yaz.',
        expectedKeywords: ['süreç', 'kayıp', 'standart', 'ekip', 'ölçüm'],
      },
      {
        id: 'pp-3',
        category: 'Davranışsal',
        question: 'Kalite sapması tespit edildiğinde sevkiyat baskısına karşı nasıl karar alırsın?',
        hint: 'Müşteri güvenliği, karantina prosedürü ve kök neden analizi vurgula.',
        expectedKeywords: ['kalite', 'risk', 'karar', 'rapor', 'sonuç'],
      },
    ],
  },
  {
    roleId: 'rd-engineer',
    roleTitle: 'Ar-Ge & Prototipleme Mühendisi',
    questions: [
      {
        id: 'rd-1',
        category: 'Teknik / Vaka',
        question: 'Bir araştırma hipotezini hızlı ve düşük maliyetli bir prototiple nasıl doğrularsın?',
        hint: 'MVP kapsamı, test matrisi ve başarısızlıkta pivot kriterini belirt.',
        expectedKeywords: ['prototip', 'test', 'hipotez', 'maliyet', 'veri'],
      },
      {
        id: 'rd-2',
        category: 'Davranışsal',
        question: 'Deneysel bir çalışmada beklediğin sonuç çıkmadığında süreci nasıl yönetirsin?',
        hint: 'Değişken kontrolü, literatür/log incelemesi ve bulgu paylaşımı ekle.',
        expectedKeywords: ['analiz', 'deney', 'öğrenme', 'rapor', 'ekip'],
      },
      {
        id: 'rd-3',
        category: 'Süreç & Takım',
        question: 'Ar-Ge çıktısını saha veya ürün ekibine devrederken hangi dokümantasyonu hazırlarsın?',
        hint: 'Sınır koşulları, kalibrasyon notları ve bakım gereksinimlerini yaz.',
        expectedKeywords: ['dokümantasyon', 'devir', 'standart', 'test', 'sonuç'],
      },
    ],
  },
]

const normalizeTr = (text: string) =>
  text
    .toLocaleLowerCase('tr-TR')
    .replaceAll('ı', 'i')
    .replaceAll('ğ', 'g')
    .replaceAll('ü', 'u')
    .replaceAll('ş', 's')
    .replaceAll('ö', 'o')
    .replaceAll('ç', 'c')

export function evaluateInterviewAnswer(
  question: InterviewQuestion,
  rawAnswer: string,
): InterviewEvaluation {
  const answer = rawAnswer.trim()
  const normAnswer = normalizeTr(answer)
  const wordCount = answer ? answer.split(/\s+/).length : 0

  const situation = /(durum|senaryo|projede|stajda|kulüpte|once|baslangic|problem|sorun)/.test(normAnswer) && wordCount >= 18
  const action = /(yaptim|kurdum|analiz|tasarladim|koordine|test ettim|uyguladim|cozdum|incelerim|planlarim)/.test(normAnswer)
  const result = /(sonuc|kazandik|azaldi|artti|iyilesti|tamamlandi|sagladim|teslim)/.test(normAnswer)
  const metrics = /(\d+\s*%|\d+\s*(hafta|ay|gun|dk|saat|kisi|kullanici|ms)|oran|metrik|kpi|skor)/.test(normAnswer)

  const matchedKeywords = question.expectedKeywords.filter((kw) =>
    normAnswer.includes(normalizeTr(kw)),
  )
  const missingKeywords = question.expectedKeywords.filter(
    (kw) => !normAnswer.includes(normalizeTr(kw)),
  )

  const lengthScore = wordCount >= 75 ? 25 : wordCount >= 40 ? 18 : wordCount >= 15 ? 10 : 3
  const starScore =
    (situation ? 10 : 0) +
    (action ? 15 : 0) +
    (result ? 10 : 0) +
    (metrics ? 10 : 0)
  const keywordScore = question.expectedKeywords.length
    ? Math.round((matchedKeywords.length / question.expectedKeywords.length) * 30)
    : 0

  const score = Math.min(100, lengthScore + starScore + keywordScore)

  const strengths: string[] = []
  if (action) strengths.push('Somut aksiyon adımlarını net ifade ettin.')
  if (result) strengths.push('Çıktı/sonuç odaklı bir kapanış kurdun.')
  if (metrics) strengths.push('Sayısal metrik veya zaman çerçevesi kullanarak kanıt sundun.')
  if (matchedKeywords.length >= 2) {
    strengths.push(`Role uygun anahtar kavramları kullandın (${matchedKeywords.slice(0, 3).join(', ')}).`)
  }
  if (!strengths.length) strengths.push('Soruya doğrudan yanıt verme başlangıcı yaptın.')

  const improvements: string[] = []
  if (wordCount < 40) {
    improvements.push('Yanıtını biraz daha detaylandır (hedef: 45–120 kelime arası).')
  }
  if (!situation) {
    improvements.push('Bağlam/durum cümlesiyle başla (STAR: Situation).')
  }
  if (!metrics) {
    improvements.push('Etkiyi görünür kılmak için yüzde, süre veya kullanıcı sayısı gibi bir metrik ekle.')
  }
  if (missingKeywords.length) {
    improvements.push(`Şu kavramları da yanıtına dahil etmeyi dene: ${missingKeywords.slice(0, 3).join(', ')}.`)
  }

  return {
    score,
    starChecks: { situation, action, result, metrics },
    matchedKeywords,
    missingKeywords,
    strengths,
    improvements,
  }
}

const HISTORY_KEY = 'kampuskopru-interview-history'

export function loadInterviewHistory(): InterviewSessionRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveInterviewHistory(records: InterviewSessionRecord[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(records.slice(0, 30)))
  } catch {
    /* storage unavailable */
  }
}