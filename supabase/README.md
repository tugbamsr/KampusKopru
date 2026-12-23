# KampüsKöprü Supabase altyapısı

Mevcut React + Vite demo uygulaması Supabase istemcisini çağırmaz. Demo oturumu ve
yerel kayıtlar olduğu gibi kalır. `src/supabase-auth.ts` isteğe bağlı bağlı mod için
hazırdır; yalnızca Figma Make’in bağlantıyla sağladığı genel istemci anahtarını kullanır.
Supabase hataları çağırana iletilir; demo deposuna geri dönülmez.

## Kurulum sırası

1. `preflight.sql` dosyasını hedef projenin SQL Editor'ünde ayrı olarak çalıştırın.
   Bu salt okunur sorgular kullanıcı satırlarına dokunmadan ad çakışmalarını ve
   mevcut kayıt tetikleyicilerini listeler. Anonim REST yanıtı, SQL kataloğunun
   tamamını veya bir tablonun kesin olarak mevcut olmadığını göstermez.
   Ardından `migrations/20261216000000_kampuskopru.sql` dosyasını inceleyin. Hedef Supabase
   projesinde aynı adlı şema, tablolar veya politikalar varsa önce çakışmaları
   inceleyin. Geçiş mevcut tabloları devralmaz veya silmez; çakışmada işlem geri alınır.
2. Geçişi açık onaydan sonra önce ayrı bir Supabase test projesinde, sonra
   yetkili veritabanı bağlantısıyla hedef projede uygulayın. Supabase SQL Editor kullanılabilir. CLI kullanılıyorsa
   proje referansını doğrulayıp migration geçmişini CLI üzerinden takip edin;
   aynı dosyayı iki farklı yöntemle ikinci kez çalıştırmayın.
3. Supabase Auth’ta e-posta sağlayıcısını ve e-posta doğrulamasını etkinleştirin,
   gerçek adresleri kullanmadan önce SMTP ve gönderim sınırlarını yapılandırın.
   Site URL ve izin verilen dönüş adreslerini gerçek uygulama adresiyle sınırlandırın.
4. Bağlı mod etkinleştirilirken uygulama açılışında Auth istemcisini başlatın.
   PKCE doğrulama ve şifre yenileme dönüşlerini ele alın; `PASSWORD_RECOVERY`
   olayını şifre belirleme ekranına yönlendirin. Oturum geri yüklenene kadar
   rol ekranına geçmeyin. Rolü Auth metadata’sından değil, RLS ile korunan
   kullanıcı profilinden okuyun. Auth hatalarını Türkçe gösterin.
5. Yönetici yetkisini yalnızca kimliği doğrulanmış, yetkilendirilmiş personele
   güvenilir veritabanı işlemiyle atayın. Yönetici işlemleri `aal2` gerektirir;
   bağlı mod açılmadan önce MFA kayıt ve doğrulama adımlarını tamamlayın.
   Öğrenci/mezun seçimi öz beyandır; üniversite mensubiyeti ayrıca doğrulanmalıdır.

Şema gerçek kullanıcı, yönetici veya katalog verisi eklemez. Mevcut Auth hesapları
için otomatik rol veya profil ataması yapılmaz. `kampuskopru` kayıt işaretiyle
gelen yeni kayıtlar için tetikleyici yalnız öğrenci/mezun profili açar. E-posta
Auth’ta kalır; dizin sorgusu telefon, e-posta ve CV döndürmez. İstemciye administrator
veya service-role anahtarı verilmemelidir. Yerel veri aktarımı kapsam dışıdır.

## İlk yöneticinin atanması (elle, geçişten sonra)

1. Yetkili proje sahibi, personelin kimliğini ve idari görevlendirmesini uygulama
   dışında doğrular. Supabase **Authentication → Users** ekranından mevcut,
   e-postası doğrulanmış hesabın UUID’sini ve adresini kontrol eder. Yalnızca
   mevcut bir KampüsKöprü profili yükseltilir; bu işlem yeni hesap açmaz.
2. Personel MFA kaydını tamamlar. Yetkili proje sahibi, SQL Editor’de aşağıdaki
   ayrı işlemi çalıştırır. UUID ve e-posta yer tutucularını değiştirir. Sonuçta
   **tam bir doğru satır** görmeden `commit` çalıştırmaz; aksi durumda `rollback`
   çalıştırır. E-posta tek başına atama ölçütü değildir.

   ```sql
   begin;
   update public.profiles p
   set role = 'admin', class = null
   from auth.users u
   where p.id = u.id
     and u.id = '<doğrulanmış-hesap-uuid>'::uuid
     and lower(u.email) = lower('<doğrulanmış-e-posta>')
     and u.email_confirmed_at is not null
     and p.role in ('student', 'alumni')
   returning p.id, p.role;
   -- Aynı işlem içinde sonucu doğrulayın; COMMIT ya da ROLLBACK ile bitirin.
   ```

   SQL Editor açık işlemi çağrılar arasında korumuyorsa, adımın tamamını tek
   işlemde yürütebilen güvenilir bir PostgreSQL istemcisi kullanın.
3. Atama kararını, UUID’yi ve zamanı kurumun erişim kaydına işleyin. Personel
   yeni oturumda MFA doğrulamasıyla `aal2` alır. Yönetici rolü yalnız
   `profiles.role` üzerinden okunur; kayıt metadatası ve istemci istekleri
   role yazamaz. Bu geçiş, randevu okumaları için ayrı bir denetim günlüğü kurmaz.

## Yetki ve işlemler

- `profiles`: Kullanıcı yalnız kendi özel profilini okuyup izin verilen alanlarını
  düzenleyebilir. Rol ve kimlik düzenlenemez.
- `alumni_profiles` / `mentoring_availability`: Mezun kendi dizin alanlarını
  güncelleyebilir ve kendi saatlerini açabilir. Yalnız kendisine ait gelecekteki
  saatleri değiştirebilir veya silebilir; aktif rezervasyon varsa birleşik
  yabancı anahtar işlemi reddeder. Kapanan randevular saat yuvasından ayrılır,
  ancak katılımcılar ve özgün zamanlar korunur. Üyeler görünür profilleri ve
  yayıma açık ileri tarihli saatleri okuyabilir. Dizin için `kampus_alumni_directory`.
- `mentoring_appointments`: İlgili öğrenci, ilgili mezun ve `aal2` ile doğrulanmış
  yetkili yönetici okuyabilir. Yöneticiye randevu değiştirme yetkisi verilmez.
  Öğrenci `kampus_reserve_mentoring` ile talep
  açar; katılımcı ve mevcut duruma göre `kampus_appointment_status` kullanılır.
  PostgreSQL zaman aralığı kısıtı çakışan aktif talepleri engeller.
- `opportunities` / `events`: Doğrulanmış üyeler yayımlananları, MFA’lı yöneticiler
  taslakları da görür. Yalnız MFA’lı yöneticiler içerik ekleyip güncelleyebilir;
  kaldırmak için `archived` kullanılır.
- `applications` / `event_registrations`: Kendi kayıtları üyelere, incelemeye
  yetkili kayıtlar MFA’lı yöneticilere görünür. Üye işlemleri `kampus_apply`,
  `kampus_application_status` ve `kampus_event_registration` üzerinden geçer.
- `notifications`: Yalnız alıcı okuyabilir ve `kampus_mark_notification_read`
  ile okundu işaretleyebilir. Bildirim işlemin parçasıdır; işlem geri alınırsa
  bildirim de geri alınır.

## Güvenlik doğrulaması

İzole ve boş PostgreSQL 17 ortamında sırayla `tests/postgres-auth-stub.sql`,
migration ve `tests/security.sql` dosyalarını `psql -X -v ON_ERROR_STOP=1` ile
çalıştırın. Test dosyası geçici kimliklerle işlem yapıp geri alır; iki test dosyasını
bağlı projede çalıştırmayın. Auth erişim iddiaları bu testte taklit edilir.
Gerçek e-posta teslimi, PKCE, şifre yenileme ve MFA akışları, geçiş uygulandıktan
sonra ayrı bir Supabase test projesinde uçtan uca doğrulanmalıdır.
