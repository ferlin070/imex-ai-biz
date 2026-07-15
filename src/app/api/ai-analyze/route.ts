import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const {
      tajuk,
      scorePersembahan,
      scoreSemangat,
      scoreIdea,
      maxPersembahan,
      maxSemangat,
      maxIdea,
      scoreTotal,
      maxTotal,
      peratus
    } = await req.json();

    if (!tajuk) {
      return NextResponse.json({ success: false, message: 'Tajuk projek diperlukan' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey) {
      // Jika API Key wujud, hubungi Google Gemini API secara terus
      const prompt = `
Anda adalah Pakar Komersialan Inovasi TVET dan Konsultan Perniagaan AI yang berpengalaman di Malaysia. 
Tugas anda adalah menganalisis projek inovasi usahawan berikut dan berikan laporan komersialan yang bernilai tinggi:

Maklumat Projek & Pemarkahan Juri:
- Tajuk Projek Inovasi: "${tajuk}"
- Skor Persembahan & Penyampaian: ${scorePersembahan}/${maxPersembahan} (${((scorePersembahan / maxPersembahan) * 100).toFixed(1)}%)
- Skor Semangat Berpasukan: ${scoreSemangat}/${maxSemangat} (${((scoreSemangat / maxSemangat) * 100).toFixed(1)}%)
- Skor Idea Boleh Dipasarkan (Commercial Potential): ${scoreIdea}/${maxIdea} (${((scoreIdea / maxIdea) * 100).toFixed(1)}%)
- Jumlah Skor Keseluruhan Juri: ${scoreTotal}/${maxTotal} (Peratusan Prestasi: ${peratus}%)

Berdasarkan data pemarkahan dan tajuk projek di atas, sila berikan laporan analisis komersialan dalam format JSON mengikut skema struktur di bawah. Hasilkan analisis yang khusus untuk tajuk projek tersebut (contohnya, jika projek itu berkaitan freezer/solar/system, sesuaikan huraian SWOT dan saranan mengikut bidang tersebut secara realistik):

{
  "ringkasan": "Tulis 2-3 ayat ringkasan eksekutif dalam Bahasa Melayu profesional tentang potensi komersial projek ini di pasaran Malaysia dan industri berkaitan.",
  "swot": {
    "kekuatan": "Nyatakan 1-2 kekuatan utama idea ini dari segi inovasi, penyelesaian masalah, atau kelebihan teknikal.",
    "kelemahan": "Nyatakan 1-2 kelemahan idea ini dari sudut pelaksanaan, kos, atau kekangan fizikal.",
    "peluang": "Nyatakan 1-2 peluang pasaran, trend, geran kerajaan, atau industri di Malaysia yang boleh diterokai.",
    "ancaman": "Nyatakan 1-2 ancaman luaran seperti persaingan, isu paten, atau kebergantungan perkakasan import."
  },
  "saranan": [
    {
      "aspek": "Teknikal",
      "huraian": "Tulis cadangan penambahbaikan teknikal yang spesifik untuk projek ini."
    },
    {
      "aspek": "Pemasaran",
      "huraian": "Tulis strategi pemasaran atau penentuan sasaran audiens/industri pasaran yang tepat."
    },
    {
      "aspek": "Kewangan & Bisnes",
      "huraian": "Tulis cadangan pengurusan kos, pendaftaran intelek, atau model hasil perniagaan (revenue model)."
    }
  ],
  "elevatorPitch": "Tulis skrip elevator pitch 60-saat yang bersemangat, profesional, dan meyakinkan untuk dibentangkan kepada pelabur atau VC. Mulakan dengan cangkuk (hook) yang menarik berkenaan tajuk projek ini."
}

PENTING:
1. Pastikan jawapan anda dalam Bahasa Melayu sepenuhnya.
2. Respons mesti dalam format JSON sahaja. Jangan letakkan markdown code block seperti \`\`\`json atau apa-apa ulasan teks di luar JSON. Pastikan JSON itu sah (valid JSON).
`;

      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                responseMimeType: 'application/json'
              }
            })
          }
        );

        if (response.ok) {
          const resJson = await response.json();
          const responseText = resJson.candidates?.[0]?.content?.parts?.[0]?.text || '';
          const cleanedText = responseText.trim();
          
          try {
            const parsedData = JSON.parse(cleanedText);
            return NextResponse.json({
              success: true,
              engine: 'Gemini 2.5 Flash',
              data: parsedData
            });
          } catch (jsonErr) {
            console.error('Gemini JSON Parse Error. Raw Text:', cleanedText, jsonErr);
            // Jika ralat parsing, teruskan ke fallback untuk keselamatan
          }
        } else {
          const errText = await response.text();
          console.error('Gemini API Error:', errText);
        }
      } catch (apiErr: unknown) {
        const errorMsg = apiErr instanceof Error ? apiErr.message : 'Unknown API error';
        console.error('Gemini API Request exception:', errorMsg);
      }
    }

    // ==========================================
    // LOCAL HEURISTIC FALLBACK ENGINE
    // ==========================================
    let ringkasan = "";
    let kekuatan = "";
    let kelemahan = "";
    let peluang = "";
    let ancaman = "";
    let saranan = [];
    let elevatorPitch = "";

    const titleUpper = tajuk.toUpperCase();
    if (titleUpper.includes("FREEZER") || titleUpper.includes("COOL") || titleUpper.includes("AIR-CONDITIONING") || titleUpper.includes("CONDENSER") || titleUpper.includes("SEJUK")) {
      ringkasan = `Projek "${tajuk}" menawarkan inovasi penyejukan pintar berkecekapan tinggi. Sistem ini berpotensi besar untuk membantu pengusaha premis komersial dan industri makanan sejuk beku di Malaysia mengurangkan penggunaan elektrik yang biasanya menjadi kos overhed terbesar mereka.`;
      kekuatan = "Reka bentuk modular yang cekap tenaga, automasi kawalan suhu pintar, dan pengurangan kos bil elektrik secara nyata.";
      kelemahan = "Kos perkakasan permulaan (pemasangan komponen sensor pintar dan injap kawalan) yang relatif lebih tinggi bagi IKS kecil.";
      peluang = "Permintaan yang melonjak dalam projek pembinaan bangunan hijau, pasar raya moden, serta insentif cukai teknologi hijau daripada kerajaan.";
      ancaman = "Lambakan produk penyaman udara berharga murah di pasaran luar negara yang belum diuji standard keselamatannya.";
      saranan = [
        { aspek: "Teknikal", huraian: "Integrasikan mikropengawal yang lebih kos-efektif serta lakukan ujian ketahanan berterusan bagi mendapatkan kelayakan sijil SIRIM/Suruhanjaya Tenaga." },
        { aspek: "Pemasaran", huraian: "Sasarkan kempen pemasaran awal kepada pengusaha IKS makanan sejuk beku tempatan yang terkesan dengan kenaikan tarif elektrik komersial." },
        { aspek: "Kewangan & Bisnes", huraian: "Perkenalkan pakej sewaan peralatan (Equipment Leasing) untuk mengurangkan beban pelaburan awal usahawan dan mewujudkan aliran tunai berulang (recurring revenue)." }
      ];
      elevatorPitch = `Salam sejahtera pelabur sekalian! Tahukah anda bahawa bil elektrik sistem penyejukan komersial menyumbang sehingga 40% kos operasi perniagaan makanan? Kami membawakan penyelesaian melalui "${tajuk}". Dengan teknologi penyejukan pintar berkecekapan tinggi, sistem kami mampu mengurangkan bil elektrik sehingga 30% berbanding model konvensional. Pasaran kami adalah ribuan pengusaha restoran, stor sejuk beku, dan rantaian pembekal makanan di Malaysia. Kami mencari pelaburan rakan niaga untuk memulakan fasa prototaip komersial pertama. Mari jadikan industri penyejukan lebih hijau dan menguntungkan bersama kami!`;
    } else if (titleUpper.includes("SOLAR") || titleUpper.includes("COOP") || titleUpper.includes("GRASS") || titleUpper.includes("RUMPUT") || titleUpper.includes("PADI") || titleUpper.includes("PIPE") || titleUpper.includes("SAGO") || titleUpper.includes("SPRAYER")) {
      ringkasan = `Projek "${tajuk}" membawakan konsep agroteknologi pintar dipacu tenaga solar untuk mendesentralisasikan operasi pertanian luar bandar di Malaysia. Sistem ini membantu petani meningkatkan pengeluaran hasil tani dengan kos operasi sifar grid kuasa.`;
      kekuatan = "Penggunaan tenaga boleh baharu secara penuh (off-grid solar), mesra alam, dan mampu beroperasi 24 jam secara automatik tanpa pengawasan manual.";
      kelemahan = "Kecekapan sistem bergantung kepada faktor cuaca buruk yang berpanjangan dan jangka hayat bateri simpanan solar.";
      peluang = "Dana geran padanan dan pembiayaan agroteknologi (Smart Farming) bernilai jutaan ringgit oleh Kementerian Pertanian dan Keterjaminan Makanan.";
      ancaman = "Kurangnya pemahaman usahawan tani tradisional terhadap penyelenggaraan perkakasan elektronik digital ladang.";
      saranan = [
        { aspek: "Teknikal", huraian: "Sediakan pilihan modul pengecasan hibrid (solar + bateri sandaran mudah alih) untuk memastikan kesinambungan bekalan kuasa ketika musim tengkujuh." },
        { aspek: "Pemasaran", huraian: "Bina perkongsian strategik dengan Jabatan Pertanian Negeri untuk mendemonstrasikan prototaip terus kepada komuniti peladang." },
        { aspek: "Kewangan & Bisnes", huraian: "Fokus pada jualan produk terus bersama pakej jaminan waranti bateri 2 tahun untuk meningkatkan keyakinan pembeli luar bandar." }
      ];
      elevatorPitch = `Selamat pagi semua! Kos operasi buruh ladang yang tinggi serta isu ketiadaan bekalan elektrik di pedalaman ladang adalah cabaran utama sekuriti makanan Malaysia. Kami memperkenalkan "${tajuk}", sistem agroteknologi pintar off-grid berkuasa solar. Projek ini beroperasi sepenuhnya secara automatik untuk memotong kos buruh ladang sehingga 50%. Dengan sokongan pasaran sasaran yang jelas dan sokongan daripada dasar pertanian pintar negara, kami bersedia membawa sistem ini ke ladang-ladang di seluruh negara. Mari kita labur dalam inovasi pertanian mampan demi keterjaminan makanan masa depan!`;
    } else if (titleUpper.includes("VEHICLE") || titleUpper.includes("ANTI THEFT") || titleUpper.includes("ENGINE") || titleUpper.includes("KART") || titleUpper.includes("SPRING") || titleUpper.includes("TROLLEY") || titleUpper.includes("WELDING") || titleUpper.includes("CUTTER") || titleUpper.includes("ARCHERY") || titleUpper.includes("HOIST") || titleUpper.includes("SANDBLASTING") || titleUpper.includes("SCOOTER")) {
      ringkasan = `Projek "${tajuk}" menyasarkan peningkatan produktiviti dan standard keselamatan di tempat kerja industri berat serta kegunaan domestik melalui reka bentuk mekanikal ergonomik yang berdaya tahan tinggi.`;
      kekuatan = "Pembinaan struktur fizikal yang kukuh, keselamatan pengguna yang dijamin, serta keupayaan mempercepatkan kerja-kerja manual.";
      kelemahan = "Berat fizikal yang agak besar memerlukan kajian penambahbaikan bahan kepada keluli aloi ringan bagi meningkatkan mobiliti.";
      peluang = "Keperluan mendesak bagi pematuhan standard keselamatan keselamatan pekerjaan (OSHA) dalam kalangan bengkel dan kilang IKS di Malaysia.";
      ancaman = "Banjir produk perkakasan kos rendah dari pasaran luar negara yang tiada pensijilan keselamatan rasmi.";
      saranan = [
        { aspek: "Teknikal", huraian: "Kaji semula reka bentuk fizikal bagi menggunakan bahan komposit aluminium/aloi ringan bagi meningkatkan ketahanan karat dan mengurangkan berat sebanyak 20%." },
        { aspek: "Pemasaran", huraian: "Posisikan produk sebagai 'Alatan Patuh OSHA Vokasional' untuk menyasarkan pasaran kolej kemahiran dan bengkel berdaftar." },
        { aspek: "Kewangan & Bisnes", huraian: "Bina model pengeluaran kelompok bersasar (Batch Manufacturing) untuk mengelakkan lambakan inventori awal sebelum mendapat tempahan rasmi." }
      ];
      elevatorPitch = `Salam! Kunci kejayaan sesebuah syarikat pembuatan terletak pada keselamatan pekerja dan kepantasan operasi mereka. Melalui "${tajuk}", kami menyediakan penyelesaian mekanikal pintar yang telah diuji untuk mengurangkan risiko kemalangan industri sebanyak 40% dan mempercepatkan produktiviti pemasangan. Produk kami menyasarkan lebih 10,000 bengkel automotif dan logistik di Malaysia. Kami mencari pelaburan strategik untuk mendaftarkan paten dan memulakan fabrikasi komersial. Labur sekarang untuk masa depan industri kerja yang lebih safer!`;
    } else if (titleUpper.includes("SYSTEM") || titleUpper.includes("BOOKING") || titleUpper.includes("SCANNER") || titleUpper.includes("CLOUD") || titleUpper.includes("PUZZLE") || titleUpper.includes("BARCODE") || titleUpper.includes("E-TROLLEY")) {
      ringkasan = `Projek "${tajuk}" mendigitalkan aliran kerja konvensional yang lembap melalui pengkomputeran awan dan sistem pengesanan masa nyata. Sesuai untuk usahawan yang ingin mengoptimumkan pengurusan inventori atau tempahan perkhidmatan premis secara efisien.`;
      kekuatan = "Integrasi data masa nyata, akses sistem mesra peranti mudah alih, dan kemudahan skalabiliti perisian tanpa had.";
      kelemahan = "Kebergantungan mutlak kepada sambungan internet di tapak pelaksanaan serta risiko keselamatan pencerobohan data jika tidak dikawal.";
      peluang = "Trend pendigitalan perniagaan runcit dan sokongan geran padanan digital usahawan (MDEC Digital Grant) di Malaysia.";
      ancaman = "Persaingan sengit daripada sistem pengurusan antarabangsa sedia ada yang mempunyai bajet pemasaran yang besar.";
      saranan = [
        { aspek: "Teknikal", huraian: "Terapkan penyulitan data SSL yang ketat dan fungsi mod luar talian (Local Offline Sync) bagi memastikan data tidak hilang apabila internet terputus." },
        { aspek: "Pemasaran", huraian: "Tawarkan model perniagaan SaaS freemium untuk memberi peluang kepada usahawan runcit mencuba sistem sebelum melanggan pakej premium." },
        { aspek: "Kewangan & Bisnes", huraian: "Gunakan infrastruktur awan serverless (seperti Supabase/Firebase) untuk mengurangkan bil hosting awan bulanan syarikat." }
      ];
      elevatorPitch = `Salam sejahtera! Dalam dunia perniagaan moden yang serba pantas, sistem operasi yang perlahan dan tidak teratur bermakna anda sedang membuang wang. Kami membawakan "${tajuk}", sebuah penyelesaian sistem digital berasaskan awan yang mengautomasikan pengurusan data operasi perniagaan secara real-time. Sistem ini mudah dipasang dan mengurangkan masa pemprosesan pesanan sehingga 60%. Dengan kos langganan SaaS yang fleksibel, sistem kami sedia dikembangkan kepada ribuan pelanggan runcit. Sertai kami meneraju gelombang pendigitalan usahawan hari ini!`;
    } else {
      ringkasan = `Inovasi "${tajuk}" direka khas berasaskan gabungan kemahiran teknikal TVET untuk menyelesaikan masalah seharian industri tempatan, mewujudkan alternatif tempatan berkualiti tinggi yang mampu bersaing dalam pasaran usahawan mikro.`;
      kekuatan = "Penyelesaian masalah praktikal berasaskan keperluan pasaran tempatan sebenar dan kos pengeluaran permulaan yang rendah.";
      kelemahan = "Kurangnya penjenamaan perniagaan profesional dan jaringan pengedar jualan fizikal di peringkat permulaan.";
      peluang = "Program bimbingan usahawan muda Mara (PUMA) dan peluang menyertai ekosistem inkubator universiti teknikal.";
      ancaman = "Isu pendedahan idea inovasi tanpa perlindungan paten yang membolehkan ia mudah ditiru pihak lain.";
      saranan = [
        { aspek: "Teknikal", huraian: "Bina dokumentasi lukisan teknikal yang lengkap dan segera failkan perlindungan Harta Intelek (IP) / Hak Cipta Reka Bentuk." },
        { aspek: "Pemasaran", huraian: "Lancarkan video demo pendek di platform TikTok & YouTube untuk menarik minat bakal pelabur dan prapembeli." },
        { aspek: "Kewangan & Bisnes", huraian: "Bina kertas kerja cadangan perniagaan lengkap dengan margin keuntungan 35-40% bagi menarik minat geran mikro agensi TVET." }
      ];
      elevatorPitch = `Hi semua! Setiap inovasi hebat dicipta untuk membekalkan penyelesaian yang praktikal. Kami memperkenalkan "${tajuk}", penyelesaian khusus berorientasikan kemahiran TVET komersial. Prototaip kami telah diuji secara lapangan dan terbukti menyelesaikan masalah komuniti sasaran kami dengan sangat efektif. Kami menyasarkan pasaran pengguna mikro di seluruh Malaysia dan mencari rakan kongsi dana awal untuk mempercepatkan proses komersialan produk. Mari kita labur dalam inovasi berkualiti buatan Malaysia!`;
    }

    // Kembalikan jawapan heuristik yang berkualiti tinggi
    return NextResponse.json({
      success: true,
      engine: 'Local Heuristic Fallback (Offline Mode)',
      data: {
        ringkasan,
        swot: {
          kekuatan,
          kelemahan,
          peluang,
          ancaman
        },
        saranan,
        elevatorPitch
      }
    });

  } catch (e: unknown) {
    const errorMsg = e instanceof Error ? e.message : 'Ralat tidak diketahui';
    console.error('[POST /api/ai-analyze] Exception:', errorMsg);
    return NextResponse.json({ success: false, message: errorMsg }, { status: 500 });
  }
}
