const origin = "https://photo.bconf.com";

export const pages = [
  {
    path: "/", alt: "/en/", spec: "ru_passport_35x45",
    title: "Фото на документы онлайн бесплатно — обрезка и замена фона",
    heading: "Фото на документы", label: "Все форматы",
    description: "Подготовьте фото на паспорт, анкету или пропуск в браузере. Обрежьте снимок до 35×45 мм или 2×2 дюймов, смените фон и скачайте PNG без регистрации.",
    question: "Как сделать фото на документы дома?",
    steps: [
      "Встаньте перед однотонной стеной лицом к окну. Поставьте камеру на уровне глаз и оставьте место над головой и по бокам.",
      "Выберите снимок и формат документа. Редактор выровняет кадр по глазам. Если он не нашёл лицо, переместите фото вручную и измените масштаб.",
      "Проверьте контуры волос и плеч. Для пропуска можно выбрать квадрат 1000×1000 пикселей. Скачайте PNG без направляющих."
    ],
    tip: "Перед подачей уточните размер, тип файла и допустимость замены фона у получателя. Редактор не гарантирует, что фото примут."
  },
  {
    path: "/en/", alt: "/", spec: "eu_35x45",
    title: "Free passport and ID photo maker | Crop and change background",
    heading: "Passport & ID photos", label: "All formats",
    description: "Make a 35×45 mm, 2×2 inch or square ID photo in your browser. Adjust the crop, change the background and download a free PNG without signing up.",
    question: "How do I take an ID photo at home?",
    steps: [
      "Face a window with a plain wall behind you. Position the camera at eye level and leave space above your head and around your shoulders.",
      "Choose a photo and select the size you need. The editor aligns the eyes automatically. Drag to move the crop and pinch or scroll to zoom.",
      "Check the edges of your hair and shoulders. For a badge or profile, try the 1000×1000 pixel square. Download the PNG without guides."
    ],
    tip: "Check the required size, file type and editing rules with the recipient. This editor cannot certify a photo for official use."
  },
  {
    path: "/35x45/", alt: "/en/35x45/", spec: "ru_passport_35x45",
    title: "Фото на паспорт 35×45 мм онлайн — 413×531 пиксель",
    heading: "Фото на паспорт 35×45 мм", label: "Паспорт 35×45 мм",
    description: "Обрежьте фото на паспорт до 3,5×4,5 см онлайн. Шаблон для паспорта РФ открывается сразу. Проверьте положение лица и скачайте PNG 413×531 пиксель.",
    question: "Как распечатать фото 3,5×4,5 см без искажений?",
    steps: [
      "Откройте вертикальное фото. Шаблон «Паспорт РФ» уже выбран. Для другого документа есть отдельный формат 35×45 мм с немного другим положением лица.",
      "Проверьте отступ над макушкой и положение глаз по линиям. Для точной подстройки перетащите снимок или измените масштаб двумя пальцами.",
      "Скачайте файл 413×531 пиксель. В настройках печати задайте ширину 35 мм и высоту 45 мм. Отключите подгонку под лист."
    ],
    tip: "Размер в пикселях рассчитан для печати при 300 точках на дюйм. Программа печати может выбрать другой масштаб, поэтому измерьте первый отпечаток линейкой. Уточните требования к обработке и подаче фото."
  },
  {
    path: "/en/35x45/", alt: "/35x45/", spec: "eu_35x45",
    title: "35×45 mm passport photo online | Crop to 413×531 pixels",
    heading: "35×45 mm passport photo", label: "35×45 mm",
    description: "Crop a portrait to 3.5×4.5 cm for free. Align the eyes, adjust the margins and save a 413×531 pixel PNG ready to size for printing.",
    question: "How do I print a 3.5×4.5 cm photo at the right size?",
    steps: [
      "Choose a portrait with room above your head. The 35×45 mm preset is already selected. Check the framing rules for your particular document.",
      "Use the horizontal guide to line up your eyes. Drag the photo to adjust the margins and pinch or scroll to zoom.",
      "Download the 413×531 pixel PNG. Set the print width to 35 mm and height to 45 mm. Turn off fit-to-page scaling."
    ],
    tip: "The pixel dimensions assume 300 pixels per inch. Print software may choose another size by default. Measure a test print before making copies."
  },
  {
    path: "/2x2/", alt: "/en/2x2/", spec: "us_2x2",
    title: "Фото 2×2 дюйма онлайн — обрезать до 600×600 пикселей",
    heading: "Фото 2×2 дюйма", label: "2×2 дюйма",
    description: "Сделайте квадратное фото 600×600 пикселей бесплатно. Настройте масштаб, сохраните исходный фон и скачайте PNG для печати размером 50,8×50,8 мм.",
    question: "Чем фото 2×2 дюйма отличается от 2×2 см?",
    steps: [
      "Два дюйма — это 50,8 мм. Если в анкете указано 2×2 см, этот шаблон для печати не подходит.",
      "Выберите снимок на ровном светлом фоне. Проверьте, что при квадратной обрезке по краям осталось место. Замена фона для этого шаблона изначально выключена.",
      "Сохраните квадрат 600×600 пикселей. При печати задайте сторону 50,8 мм. Для электронной анкеты отдельно проверьте, допускается ли PNG."
    ],
    tip: "Квадрат 1000×1000 для профиля имеет те же пропорции, но другое разрешение. Перед подачей сверьте требования к размеру головы и обработке фото."
  },
  {
    path: "/en/2x2/", alt: "/2x2/", spec: "us_2x2",
    title: "2×2 inch photo maker | Free 600×600 pixel crop",
    heading: "2×2 inch photo", label: "2×2 inches",
    description: "Crop a portrait to a 600×600 pixel square online. Keep the original background, adjust the framing and download a PNG for a 2×2 inch print.",
    question: "How many pixels are in a 2×2 inch photo?",
    steps: [
      "At 300 pixels per inch, each side measures 600 pixels. For a print, two inches equals 50.8 mm. Check the units on your form.",
      "Choose a well-lit photo on a plain background. This preset keeps the original background by default. Leave space on both sides of the head.",
      "Save the 600×600 pixel PNG and set each side to 2 inches when printing. For online forms, check whether PNG is accepted."
    ],
    tip: "A 1000×1000 profile picture has the same proportions but a different resolution. Check the head size and editing rules for your specific application."
  }
];

type Page = typeof pages[number];

export function renderPage(template: string, page: Page) {
  const en = page.path.startsWith("/en/");
  const lang = en ? "en" : "ru";
  const values: Record<string, string> = {
    ...page, lang, url: origin + page.path,
    ruUrl: origin + (en ? page.alt : page.path),
    enUrl: origin + (en ? page.path : page.alt),
    steps: page.steps.map(step => `<li>${step}</li>`).join(""),
    nav: pages.filter(item => item.path.startsWith("/en/") === en).map(item =>
      `<a href="${item.path}"${page === item ? ' aria-current="page"' : ""}>${item.label}</a>`
    ).join(""),
    schema: JSON.stringify({
      "@context": "https://schema.org", "@type": "WebApplication",
      name: page.heading, description: page.description, inLanguage: lang,
      url: origin + page.path, image: origin + "/og-image.png",
      applicationCategory: "MultimediaApplication", operatingSystem: "Any",
      offers: { "@type": "Offer", price: 0, priceCurrency: en ? "USD" : "RUB" }
    })
  };
  return template.replace(/{{(\w+)}}/g, (_, key) => values[key])
    .replace(/\[\[([^|]+)\|([^\]]+)\]\]/g, (_, ru, english) => en ? english : ru);
}

export const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(page => `  <url><loc>${origin}${page.path}</loc></url>`).join("\n")}
</urlset>`;
