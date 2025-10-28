// =================================================================================
// 1. إعدادات اللغة والثوابت
// =================================================================================

function determineCurrentLang() {
    const path = window.location.pathname;
    let lang = 'en'; // الافتراضي

    // 1. التحقق من مسار ملف المنتجات (productsX.html)
    if (path.includes('productsar.html')) {
        lang = 'ar';
    } else if (path.includes('productsit.html')) {
        lang = 'it';
    }

    // 2. إذا لم يكن اسم الملف محددًا، نعتمد على ما هو محفوظ
    else {
        lang = localStorage.getItem('siteLang') || 'en';
    }

    // 3. خطوة حاسمة: حفظ اللغة المكتشفة في localStorage لتستخدمها الصفحات الأخرى
    localStorage.setItem('siteLang', lang);

    return lang;
}

let currentLang = determineCurrentLang();
const jsonUrl = 'products.json';
let appData = { products: [], translations: {} };

// =================================================================================
// 2. دوال مساعدة عامة
// =================================================================================

function getUrlParameter(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
}

function applyTranslations() {
    const translations = appData.translations;

    // 2.1 تطبيق الترجمات على النصوص الثابتة
    document.querySelectorAll('[data-key]').forEach(element => {
        const key = element.getAttribute('data-key');
        if (translations[currentLang] && translations[currentLang][key]) {
            element.textContent = translations[currentLang][key];
        }
    });

    // 2.2 تغيير اتجاه الصفحة (RTL/LTR)
    const isRTL = currentLang === 'ar';
    document.documentElement.setAttribute('lang', currentLang);
    
    // 🔥🔥 تعديل هنا: فرض اتجاه الـbody ليتوافق مع اللغة، وهذا هو المتبع في تصميم RTL.
    // إذا كان الـNavbar لا يزال يتغير، يجب تثبيته في ملف CSS بـ (direction: rtl !important;).
 

    // 2.3 تحديث رابط العودة (خاص بصفحة التفاصيل)
    const backLink = document.getElementById('back-link');
    if (backLink) {
        let productsFileName;
        if (currentLang === 'en') {
            productsFileName = 'products.html';
        } else {
            productsFileName = `products${currentLang}.html`;
        }
        backLink.href = `./${productsFileName}`;
    }
}

function setLanguageAndReload(lang) {
    // 1. حفظ اللغة الجديدة في localStorage
    localStorage.setItem('siteLang', lang);

    const path = window.location.pathname;

    // إذا كنا في صفحة التفاصيل (productdetails.html)
    if (path.includes('productdetails.html')) {
        const currentId = getUrlParameter('id');
        const newUrl = `productdetails.html?id=${currentId}&lang=${lang}`;
        window.location.href = newUrl;
        return;
    }

    // إذا كنا في صفحة المنتجات أو Home، وجّه إلى ملف اللغة الصحيح
    let targetPage;
    
    // 🔥🔥 تعديل: عند تغيير اللغة، توجه دائمًا إلى ملف المنتجات الخاص بتلك اللغة (products.html/productsar.html)
    targetPage = lang === 'en' ? 'products.html' : `products${lang}.html`;
    
    // إذا كنت تريد العودة إلى صفحة Home (index.html) عند تغيير اللغة:
    // targetPage = 'index.html'; 

    window.location.href = `./${targetPage}`;
}

// =================================================================================
// 3. منطق صفحة المنتجات (الرئيسية)
// =================================================================================

function addDataToHTML(filterCategory = 'all') {
    const listProductHTML = document.querySelector('.listProduct');
    if (!listProductHTML || !appData.products.length) return;

    const products = appData.products;
    const translations = appData.translations;

    const filteredProducts = products.filter(product =>
        filterCategory === 'all' || product.category === filterCategory
    );

    listProductHTML.innerHTML = '';

    const nameKey = `name_${currentLang}`;
    const detailsText = translations[currentLang]['details_button'] || 'See Details';

    const detailsPageFile = 'productdetails.html';

    filteredProducts.forEach(product => {
        const columnWrapper = document.createElement('div');
        columnWrapper.className = 'col-xxl-3 col-xl-3 col-lg-4 col-md-6 col-sm-12';

        const newProduct = document.createElement('a');
        newProduct.href = `${detailsPageFile}?id=${product.id}&lang=${currentLang}`;
        newProduct.classList.add('item', 'card', 'h-100', 'shadow-sm');

        newProduct.innerHTML = `
            <img src="${product.image}" class="card-img-top p-3" alt="${product[nameKey]}">
            <div class="card-body d-flex flex-column align-items-center text-center">
                <h5 class="card-title fw-bold">${product[nameKey] || product.name_en}</h5>
            </div>
            <div class="card-footer bg-white border-0 pt-0 pb-3 d-grid">
                <button class="btn btn-success fw-bold details-button">${detailsText}</button>
            </div>
        `;

        columnWrapper.appendChild(newProduct);
        listProductHTML.appendChild(columnWrapper);
    });
    
    // 🔥🔥 خطوة حاسمة: تطبيق الترجمة على الأزرار المنشأة حديثاً.
    applyTranslations();
}

function initProductsPage() {
    // منطق الفلترة
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            const filterCategory = this.getAttribute('data-filter');
            
            // عند الضغط على زر الفلترة، يتم إنشاء المنتجات ثم تطبيق الترجمة (داخل addDataToHTML)
            addDataToHTML(filterCategory);
        });
    });
    
    // 🔥🔥 خطوة حاسمة: تطبيق الترجمة على أزرار الفلترة نفسها عند تحميل الصفحة لأول مرة.
    applyTranslations(); 
}

// =================================================================================
// 6. منطق التأثيرات العامة (Hero والـNavbar Scroll)
// =================================================================================

function initPageEffects() {
    // 1. منطق إظهار الـHero
    setTimeout(() => {
        let heroText = document.querySelector(".hero-text");
        if (heroText) heroText.classList.add("visible");
    }, 700);

    // 2. منطق شريط التمرير (الـNavbar Scroll)
    window.addEventListener("scroll", function () {
        let navbar = document.querySelector(".navbar");
        if (navbar) {
            if (window.scrollY > 2) {
                navbar.classList.add("navbar-scrolled");
            } else {
                navbar.classList.remove("navbar-scrolled");
            }
        }
    });
}

// =================================================================================
// 4. منطق صفحة التفاصيل
// =================================================================================

function renderProductDetails(product, allProducts) {
    const translations = appData.translations;
    const nameKey = `name_${currentLang}`;
    const descKey = `description_${currentLang}`;

    // 4.1 تحديث المحتوى الرئيسي
    document.getElementById('product-name').textContent = product[nameKey] || product.name_en;
    document.getElementById('product-description').textContent = product[descKey] || product.description_en;
    document.getElementById('product-main-image').src = product.image;
    document.getElementById('product-category').textContent = product.category;

    // 4.2 عرض الصور الفرعية (Thumbnails)
    const extraImagesContainer = document.getElementById('extra-images-container');
    extraImagesContainer.innerHTML = '';
    
    if (Array.isArray(product.images) && product.images.length > 0) {
        product.images.forEach(imgSrc => {
            const thumb = document.createElement('img');
            thumb.src = imgSrc;
            thumb.classList.add('extra-image-thumb');
            thumb.alt = 'Extra view';

            thumb.addEventListener('click', () => {
                const modalImage = document.getElementById('modal-image');
                modalImage.src = imgSrc;
                const imageModal = new bootstrap.Modal(document.getElementById('imageModal'));
                imageModal.show();
            });

            extraImagesContainer.appendChild(thumb);
        });
    }

    // 4.3 عرض المنتجات المشابهة (نفس الفئة)
    const similarContainer = document.querySelector('.listProduct');
    if (similarContainer && allProducts) {
        const detailsPageFile = 'productdetails.html';
        const detailsText = translations[currentLang]['details_button'] || 'See Details';

        similarContainer.innerHTML = '';
        const similarProducts = allProducts.filter(p =>
            p.category === product.category && p.id !== product.id
        ).slice(0, 4);

        similarProducts.forEach(p => {
            const columnWrapper = document.createElement('div');
            columnWrapper.className = 'col-xxl-3 col-xl-3 col-lg-4 col-md-6 col-sm-12';

            const newProduct = document.createElement('a');
            newProduct.href = `${detailsPageFile}?id=${p.id}&lang=${currentLang}`;
            newProduct.classList.add('item', 'card', 'h-100', 'shadow-sm');

            newProduct.innerHTML = `
                <img src="${p.image}" class="card-img-top p-3" alt="${p[nameKey]}">
                <div class="card-body d-flex flex-column align-items-center text-center">
                    <h5 class="card-title fw-bold">${p[nameKey] || p.name_en}</h5>
                </div>
                <div class="card-footer bg-white border-0 pt-0 pb-3 d-grid">
                    <button class="btn btn-success fw-bold details-button">${detailsText}</button>
                </div>
            `;

            columnWrapper.appendChild(newProduct);
            similarContainer.appendChild(columnWrapper);
        });
    }
    // 🔥🔥 خطوة حاسمة: تطبيق الترجمة على المنتجات المشابهة الجديدة.
    applyTranslations();
}

function initDetailsPage() {
    const productId = parseInt(getUrlParameter('id'));
    const urlLang = getUrlParameter('lang');

    // إذا وجدت اللغة في الرابط، قم بحفظها وتحديث currentLang
    if (urlLang && ['en', 'ar', 'it'].includes(urlLang)) {
        localStorage.setItem('siteLang', urlLang);
        currentLang = urlLang; // تحديث المتغير العام
        applyTranslations();
    }

    if (isNaN(productId)) {
        applyTranslations();
        return;
    }

    const product = appData.products.find(p => p.id == productId);

    if (!product) {
        console.error("خطأ: المنتج المطلوب غير موجود في ملف البيانات.");
        applyTranslations();
        return;
    }

    renderProductDetails(product, appData.products);
}

// =================================================================================
// 5. الإطلاق والتحقق من الصفحة
// =================================================================================

document.addEventListener('DOMContentLoaded', async () => {
    try {
        // جلب البيانات مرة واحدة فقط
        const response = await fetch(jsonUrl);
        const data = await response.json();

        // حفظ البيانات في الكائن العام
        appData.products = data.products || [];
        appData.translations = data.translations || {};

        // 1. تطبيق الترجمة على النصوص الثابتة فوراً (يتم تحديث currentLang هنا)
        applyTranslations();

        // 2. تشغيل التأثيرات العامة
        initPageEffects(); 

        // 3. التحقق من الصفحة لتنفيذ المنطق الخاص بها
        const isDetailsPage = document.querySelector('.product-details-container');
        const isProductsPage = document.querySelector('.filter-controls') && document.querySelector('.listProduct');

        if (isDetailsPage) {
            initDetailsPage();
        } else if (isProductsPage) {
            // عرض المنتجات الافتراضي لصفحة المنتجات
            addDataToHTML();
            initProductsPage();
        }

    } catch (error) {
        console.error("🚨 خطأ كبير: فشل في تحميل أو تحليل ملف البيانات:", error);
    }
});

