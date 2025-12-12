// 1. إعداد Supabase
// ** استبدل هذه القيم بمفاتيح مشروعك الحقيقية **
const SUPABASE_URL = 'YOUR_SUPABASE_URL'; 
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 2. معالجة نموذج تسجيل الدخول
const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const messageDiv = document.getElementById('message');

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = emailInput.value;
    const password = passwordInput.value;
    
    messageDiv.classList.add('d-none'); // إخفاء الرسائل السابقة

    // استخدام دالة signInWithPassword من Supabase Auth
    const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
    });

    if (error) {
        // عرض رسالة الخطأ
        messageDiv.textContent = 'خطأ في تسجيل الدخول. تأكد من البريد وكلمة المرور.';
        messageDiv.classList.remove('d-none');
        console.error('Supabase Error:', error.message);
    } else {
        // التحقق الإضافي (اختياري): التأكد من أن المستخدم له دور "Admin"
        // إذا كنت تستخدم جدول user_roles لتحديد صلاحيات الأدمن:
        
        // هنا يمكنك إضافة منطق للتحقق من صلاحية المستخدم كـ Admin
        // هذا يتطلب استدعاء API إضافي للتحقق من جدول user_roles الخاص بك.
        // للتسهيل الآن، سنفترض أن أي تسجيل دخول ناجح هو للأدمن (أو يجب عليك تقييد تسجيل الأدمن فقط).

        // توجيه المستخدم إلى لوحة التحكم بعد النجاح
        window.location.href = 'adminMain.html'; 
    }
});

// 3. التحقق من حالة المستخدم عند تحميل الصفحة
async function checkAdminSession() {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
        // إذا كان هناك جلسة نشطة، قم بتوجيهه مباشرة إلى لوحة التحكم
        window.location.href = 'adminMain.html';
    }
}

checkAdminSession();