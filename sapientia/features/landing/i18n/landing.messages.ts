import type { Lang } from '@/shared/interfaces/localized-text.interface';
import type { LandingMessages } from './landing-messages.interface';

/**
 * The front page, written as a newspaper (plan D8: genre-inspired, no franchise names). Every claim describes something the app
 * does today; the examples are formats, not real accounts.
 */
export const LANDING_MESSAGES: Record<Lang, LandingMessages> = {
  ms: {
    masthead: 'Warta Sapientia',
    edition: 'Edisi Perintis',
    tagline: 'Untuk murid, penjaga dan guru Malaysia',
    issue: 'Bil. 1',
    leftEar: 'Tugas lewat malam ditahan hingga 7:30 pagi',
    rightEar: 'Percuma untuk sekolah · Prototaip',

    signIn: 'Log Masuk',
    nav: {
      label: 'Bahagian akhbar',
      about: 'Tentang Sapientia',
      lead: 'Berita Utama',
      door: 'Cara Log Masuk',
      newHere: 'Akaun Baharu',
      families: 'Keluarga',
      quest: 'Papan Pelajar',
      notices: 'Notis',
    },
    switchLanguage: 'Tukar bahasa / Switch language',
    theme: 'Tema',
    pausePictures: 'Hentikan gambar bergerak',
    playPictures: 'Gerakkan gambar',

    about: {
      kicker: 'Dari Meja Pengarang',
      headline: 'Apa Itu Sapientia?',
      standfirst: 'Sapientia ialah aplikasi penyelarasan untuk sekolah di Malaysia yang mengambil kira beban kerja guru, dengan papan pelajar bertemakan permainan.',
      paragraphs: [
        'Ia bermula daripada satu pemerhatian yang masih diuji bersama guru: tugasan pentadbiran sering sampai kepada guru melalui kumpulan sembang pada bila-bila masa, tarikh akhir ditetapkan tanpa melihat beban sedia ada guru, dan kelas ganti, bukti kerja serta beban kerja rumah direkodkan secara manual.',
        'Sapientia menghimpunkan kerja itu di satu tempat. Tugas yang dihantar selepas waktu bekerja menunggu pagi hari bekerja berikutnya, tarikh akhir disemak berbanding minggu setiap guru, dan rekod yang diperlukan sekolah disimpan semasa kerja dilakukan, bukan ditaip semula kemudian.',
        'Ia melayani tiga golongan dalam satu laman: guru dan pimpinan sekolah yang menghantar dan menerima tugas; murid yang melihat kerja rumah mereka sebagai misi; dan penjaga yang mengikuti kerja rumah serta jadual waktu anak mereka.',
        'Namanya bermaksud kebijaksanaan dalam bahasa Latin. Moto pada mohornya, Ex scientia sapientia, bermaksud “daripada ilmu, lahirnya kebijaksanaan”.',
      ],
      glanceTitle: 'Sapientia Sepintas Lalu',
      glance: [
        { term: 'Apa', detail: 'Aplikasi penyelarasan sekolah yang mengambil kira beban kerja guru' },
        { term: 'Untuk', detail: 'Guru, pimpinan sekolah, murid dan penjaga di sekolah Malaysia' },
        { term: 'Idea teras', detail: 'Penghantaran tertahan: tiada tugas tiba selepas waktu bekerja' },
        { term: 'Bahasa', detail: 'Bahasa Melayu dan English' },
        { term: 'Status', detail: 'Prototaip dengan data fiksyen; belum digunakan di mana-mana sekolah' },
        { term: 'Asal', detail: 'Projek portfolio bebas' },
      ],
      principlesTitle: 'Lima Janji',
      principles: [
        { title: 'Guru tidak dipantau', body: 'Tiada “terakhir dalam talian”, tiada masa dalam aplikasi dan tiada penjejakan lokasi. Guru boleh melihat semua yang direkodkan tentang diri mereka.' },
        { title: 'Memberi amaran, bukan menyekat', body: 'Semakan beban kerja memberi maklumat; keputusan kekal pada manusia.' },
        { title: 'Data seminimum mungkin', body: 'Untuk murid: nama, kelas dan nombor yang dikeluarkan sekolah sahaja. Tiada nombor MyKad, alamat atau data kesihatan.' },
        { title: 'Setiap sekolah berasingan', body: 'Sesebuah sekolah tidak boleh membaca data sekolah lain.' },
        { title: 'Bahasa yang jelas', body: 'Tema permainan hanya pada tajuk dan mesej mesra. Label, butang dan mesej ralat kekal dalam Bahasa Melayu atau English yang mudah.' },
      ],
    },
    lead: {
      kicker: 'Penghantaran Tertahan',
      headline: 'Petang Guru Diselamatkan: Tugas Lewat Malam Kini Menunggu Pagi',
      standfirst: 'Sapientia, papan penyelarasan untuk sekolah, menahan tugas yang dihantar selepas waktu bekerja sehingga 7:30 pagi hari bekerja seterusnya.',
      paragraphs: [
        'Tugas yang dicipta pada pukul sepuluh malam Jumaat tidak lagi menyalakan telefon guru. Ia menunggu dengan senyap dan tiba pada 7:30 pagi Isnin, dan pengirim diberitahu dengan jelas: “Akan dihantar: Isnin, 7:30 pagi”.',
        'Hari bekerja mengikut kalendar sekolah masing-masing, termasuk sekolah yang hujung minggunya Jumaat dan Sabtu. Tugas yang benar-benar segera masih boleh dihantar serta-merta, tetapi hanya dengan sebab bertulis, yang direkodkan dan dikira dalam laporan bulanan.',
        'Sebelum tarikh akhir ditetapkan, Sapientia menyemak beban sedia ada setiap guru pada minggu itu dan memberi amaran jika tarikhnya terlalu dekat atau bertindih dengan kerja lain. Kelas ganti, rekod pengajaran dan bukti kerja disimpan di tempat yang sama.',
      ],
      caption: 'Bilik darjah selepas waktu sekolah. Arahan yang dihantar pada pukul 10 malam kini sampai kepada guru pada 7:30 pagi.',
    },
    quest: {
      kicker: 'Papan Pelajar',
      headline: 'Murid Menentang Raksasa Sukatan Pelajaran',
      standfirst: 'Kerja rumah menjadi peta misi, dan ulang kaji menjadi pertarungan dengan empat raksasa yang makin sukar.',
      paragraphs: [
        'Setiap kerja rumah ialah satu bilik pada peta misi murid. Murid menanda senarai semak mereka sendiri; mata pengalaman dan syiling dibayar sebaik sahaja guru merekodkan penyerahan.',
        'Di Sarang Raksasa, setiap subjek dibahagikan kepada bab, dan setiap bab mempunyai empat tahap, masing-masing dikawal raksasanya sendiri: Orang Bunian, Naga Laut, Harimau Jin dan Hantu Lelaki. Jawapan betul mencederakan raksasa; soalan yang dijawab salah akan kembali sehingga dijawab dengan betul.',
        'Murid bertarung sebagai pahlawan mereka sendiri, dengan warna pakaian yang mereka pilih.',
      ],
      caption: 'Seorang pendekar berdepan Naga Laut di Sarang Raksasa. Jawapan yang betul memenangi pertarungan.',
    },
    guardians: {
      kicker: 'Keluarga',
      headline: 'Penjaga Sentiasa Tahu',
      paragraphs: [
        'Ibu bapa dan penjaga log masuk dengan nama pengguna pada slip yang dibawa pulang daripada guru kelas. Mereka melihat kerja rumah anak dan jadual waktu kelas untuk minggu ini dan minggu depan, dan tiada apa yang mereka tidak perlukan.',
      ],
    },

    door: {
      title: 'Satu Pintu untuk Semua',
      intro: 'Murid, penjaga dan guru log masuk di halaman yang sama. Taip apa yang diberikan kepada anda:',
      roles: [
        { who: 'Murid', how: 'Nama pengguna pada slip anda', example: 'cth. ali0123' },
        { who: 'Penjaga', how: 'Nama pengguna pada slip, bermula dengan “penjaga.”', example: 'cth. penjaga.ali0123' },
        { who: 'Guru dan staf', how: 'Emel sekolah anda', example: 'cth. nama@sekolah.edu.my' },
      ],
    },
    newHere: {
      title: 'Baru di Sini?',
      paragraphs: [
        'Tiada pendaftaran terbuka. Akaun dicipta oleh sekolah, jadi hanya murid, keluarga dan staf sekolah itu sendiri boleh masuk.',
        'Murid dan penjaga menerima slip bercetak daripada guru kelas; staf menerima jemputan melalui emel. Pada log masuk pertama, anda memilih kata laluan anda sendiri.',
      ],
    },

    noticesTitle: 'Notis',
    notices: [
      { title: 'Kelas ganti', body: 'Apabila guru tidak hadir, Sapientia mencadangkan siapa yang lapang untuk mengganti setiap waktu.' },
      { title: 'Rekod pengajaran', body: 'Guru mencatat sama ada setiap kelas diadakan, dan sebabnya jika tidak.' },
      { title: 'Log jam peribadi', body: 'Rekod jam bekerja guru sendiri. Hanya jumlah bulanan dikongsi, dan hanya jika guru memilih.' },
      { title: 'Bank bahan', body: 'Bahan pengajaran dikongsi di satu tempat untuk seluruh sekolah.' },
      { title: 'Laporan bulanan', body: 'Ringkasan untuk sekolah: kelas diadakan, kelas ganti, tugasan dan setiap penghantaran segera.' },
      { title: 'Log masuk dua langkah', body: 'Staf boleh melindungi akaun dengan kod daripada aplikasi pengesah di telefon.' },
    ],

    imprint: 'Dicetak oleh Sapientia, sebuah projek portfolio bebas.',
    disclaimer: 'Prototaip: setiap nama dan rekod di dalamnya adalah fiksyen. Tidak bergabung dengan atau disokong oleh Kementerian Pendidikan Malaysia (KPM) atau mana-mana sekolah.',
  },
  en: {
    masthead: 'The Sapientia Gazette',
    edition: 'Pilot Edition',
    tagline: 'For Malaysian pupils, guardians and teachers',
    issue: 'No. 1',
    leftEar: 'Late-night tasks held until 7:30 am',
    rightEar: 'Free to schools · Prototype',

    signIn: 'Sign In',
    nav: {
      label: 'Sections',
      about: 'About Sapientia',
      lead: 'Front Page',
      door: 'How to Sign In',
      newHere: 'New Here?',
      families: 'Families',
      quest: 'Student Board',
      notices: 'Notices',
    },
    switchLanguage: 'Tukar bahasa / Switch language',
    theme: 'Theme',
    pausePictures: 'Pause moving pictures',
    playPictures: 'Play moving pictures',

    about: {
      kicker: 'From the Editor’s Desk',
      headline: 'What Is Sapientia?',
      standfirst: 'Sapientia is a workload-aware coordination app for Malaysian schools, with a game-like board for pupils.',
      paragraphs: [
        'It starts from an observation still being tested with teachers: administrative tasks often reach teachers through chat groups at any hour, deadlines are set without seeing what else a teacher already has, and relief cover, evidence of work and homework load are tracked by hand.',
        'Sapientia brings that work into one place. Tasks sent after hours wait for the next working morning, deadlines are checked against each teacher’s week, and the records a school needs are kept as the work happens rather than retyped later.',
        'It serves three groups on one site: teachers and school leaders, who send and receive tasks; pupils, who see their homework as quests; and guardians, who follow their child’s homework and timetable.',
        'Its name is Latin for wisdom. The motto on its seal, Ex scientia sapientia, means “from knowledge, wisdom”.',
      ],
      glanceTitle: 'Sapientia at a Glance',
      glance: [
        { term: 'What', detail: 'A workload-aware school coordination app' },
        { term: 'For', detail: 'Teachers, school leaders, pupils and guardians in Malaysian schools' },
        { term: 'Core idea', detail: 'Held delivery: no task arrives after working hours' },
        { term: 'Languages', detail: 'Bahasa Melayu and English' },
        { term: 'Status', detail: 'Prototype with fictional data; not yet in use at any school' },
        { term: 'Origin', detail: 'An independent portfolio project' },
      ],
      principlesTitle: 'Five Promises',
      principles: [
        { title: 'Teachers are not monitored', body: 'No “last online”, no time-in-app and no location tracking. Teachers can see everything recorded about themselves.' },
        { title: 'Warn, never block', body: 'Workload checks inform people and leave the decision with them.' },
        { title: 'Only the data needed', body: 'For pupils: name, class and a school-issued number only. No MyKad number, address or health data.' },
        { title: 'Each school kept apart', body: 'One school cannot read another school’s data.' },
        { title: 'Plain language', body: 'The game theme appears in headings and friendly messages only. Labels, buttons and error messages stay in plain Bahasa Melayu or English.' },
      ],
    },
    lead: {
      kicker: 'Held Delivery',
      headline: 'Teachers’ Evenings Saved: Late-Night Tasks Now Wait for Morning',
      standfirst: 'Sapientia, a coordination board for schools, holds any task sent after working hours until 7:30 am on the next working day.',
      paragraphs: [
        'A task created at ten o’clock on a Friday night no longer lights up a teacher’s phone. It waits quietly and arrives at 7:30 on Monday morning, and the sender is told so in plain words: “Will be delivered: Monday, 7:30 am”.',
        'Working days follow each school’s own calendar, including schools whose weekend falls on Friday and Saturday. A truly urgent task can still go out at once, but only with a written reason, which is logged and counted in the monthly report.',
        'Before a deadline is set, Sapientia checks what each teacher already has that week and warns when the date is too close or clashes with other work. Relief cover, lesson records and evidence of work are kept in the same place.',
      ],
      caption: 'A classroom after hours. Instructions sent at 10 pm now reach teachers at 7:30 am.',
    },
    quest: {
      kicker: 'Student Board',
      headline: 'Pupils Take On the Monsters of the Syllabus',
      standfirst: 'Homework becomes a quest map, and revision a duel with four monsters of rising difficulty.',
      paragraphs: [
        'Each piece of homework is a room on the pupil’s quest map. Pupils tick off their own checklist; experience points and coins are paid once the teacher records the hand-in.',
        'In the Monster Lair every subject is split into chapters, and every chapter has four levels, each guarded by its own monster: the Orang Bunian, the Naga Laut, the Harimau Jin and the Hantu Lelaki. A right answer wounds the monster; a question answered wrongly comes back until it is answered correctly.',
        'Pupils fight as their own pahlawan, in the outfit colours they choose.',
      ],
      caption: 'A pendekar faces the Naga Laut in the Monster Lair. Right answers win the fight.',
    },
    guardians: {
      kicker: 'Families',
      headline: 'Guardians Kept in the Picture',
      paragraphs: [
        'Parents and guardians sign in with the username on the slip sent home by the class teacher. They see their child’s homework and the class timetable for this week and next, and nothing they do not need.',
      ],
    },

    door: {
      title: 'One Door for Everyone',
      intro: 'Pupils, guardians and teachers all sign in on the same page. Type what you were given:',
      roles: [
        { who: 'Pupils', how: 'The username on your slip', example: 'e.g. ali0123' },
        { who: 'Guardians', how: 'The username on your slip, starting “penjaga.”', example: 'e.g. penjaga.ali0123' },
        { who: 'Teachers and staff', how: 'Your school email address', example: 'e.g. name@school.edu.my' },
      ],
    },
    newHere: {
      title: 'New Here?',
      paragraphs: [
        'There is no open sign-up. Accounts are made by the school, so only its own pupils, families and staff can come in.',
        'Pupils and guardians receive a printed slip from the class teacher; staff receive an invitation by email. On your first sign-in you choose a password of your own.',
      ],
    },

    noticesTitle: 'Notices',
    notices: [
      { title: 'Relief cover', body: 'When a teacher is away, Sapientia suggests who is free to cover each period.' },
      { title: 'Lesson records', body: 'Teachers note whether each class went ahead, and why not when it did not.' },
      { title: 'Private hours log', body: 'A teacher’s own record of hours worked. Only the monthly total is shared, and only if they choose.' },
      { title: 'Material bank', body: 'Teaching materials shared in one place for the whole school.' },
      { title: 'Monthly report', body: 'A summary for the school: classes held, relief cover, tasks and every urgent override.' },
      { title: 'Two-step sign-in', body: 'Staff can protect their account with a code from an authenticator app on their phone.' },
    ],

    imprint: 'Printed by Sapientia, an independent portfolio project.',
    disclaimer: 'Prototype: every name and record in it is fictional. Not affiliated with or endorsed by the Ministry of Education Malaysia (KPM) or any school.',
  },
};
