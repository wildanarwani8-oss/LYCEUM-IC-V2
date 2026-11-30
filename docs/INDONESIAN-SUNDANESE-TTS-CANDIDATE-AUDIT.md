# Audit Kandidat TTS Bahasa Indonesia dan Sunda

Tanggal audit: 2026-12-01  
Branch kerja: `ainun/voice-orchestrator-tests`  
Status keputusan: **belum ada satu provider yang dapat disetujui untuk produksi komersial bilingual Indonesia + Sunda**.

## Ringkasan keputusan

- **Indonesia saja — kandidat paling matang: Laras + Pocket TTS Indonesian.** Kode Laras MIT OR Apache-2.0; bobot Pocket TTS Indonesian CC-BY-4.0; model card menyatakan pelatihan dari 502 jam data LEMAS dan menyebut CC-BY-4.0 mengikuti lisensi data. Contoh voice prompt yang disediakan dinyatakan CC0. CC-BY mengizinkan penggunaan komersial dengan atribusi, tautan lisensi, dan penanda perubahan. Namun kandidat tetap memerlukan pin revisi final, audit NOTICE/dependency untuk paket distribusi, penetapan satu voice prompt yang tepat, serta review legal/provenance sebelum manifest dapat diubah menjadi approved. Laras secara eksplisit berfokus pada Bahasa Indonesia; model card menyatakan aksen regional dan bahasa selain Indonesia tidak tercakup.
- **Sunda — belum ada kandidat end-to-end yang bersih dan terverifikasi.** Dataset OpenSLR SLR44 dan turunannya Jalak menyatakan CC-BY-SA-4.0. Lisensi ini mengizinkan penggunaan komersial, tetapi mewajibkan atribusi dan ShareAlike untuk adaptasi yang didistribusikan. Model checkpoint yang ditemukan tidak mempunyai model card/provenance yang cukup untuk memastikan tepatnya bobot, bahasa, data pelatihan, dan cakupan kewajiban ShareAlike.
- **Bilingual Indonesia + Sunda — belum ada provider yang memenuhi seluruh bukti.** Jangan membuat provider baru atau mengubah registry capability hanya berdasarkan tag bahasa di dataset atau deklarasi lisensi kode.

## Kandidat yang diperiksa

### 1. Laras + Pocket TTS Indonesian — Indonesia

Sumber:
- https://github.com/Urdemonlord/laras-tts
- https://huggingface.co/anak10thn/pocket-tts-indonesian
- https://huggingface.co/datasets/LEMAS-Project/LEMAS-Dataset-train

Temuan:
- Laras adalah engine produksi lokal CPU-first yang membungkus Pocket TTS dan bobot Indonesia; endpoint upstream yang didokumentasikan adalah `POST /tts`.
- Lisensi yang diumumkan Laras: kode Laras MIT OR Apache-2.0; kode Pocket TTS MIT; bobot Pocket TTS dan bobot Indonesia CC-BY-4.0.
- Pocket TTS Indonesian menyatakan 502 jam / 298.652 ujaran dari satu shard data LEMAS Indonesia; model card menetapkan CC-BY-4.0 mengikuti data pelatihan.
- Empat prompt suara Indonesia yang disertakan disebut berasal dari Common Voice 22.0 dan CC0. Prompt suara lain tetap harus mempunyai izin pemiliknya.
- Model card menjelaskan keterbatasan nyata: data 16 kHz membatasi kualitas frekuensi tinggi; WER median evaluasi 12,50%; angka yang dipublikasikan bukan jaminan kualitas produksi. Model hanya dilatih untuk Indonesia dan tidak mencakup bahasa/aksen regional.
- Laras menyatakan CC-BY-4.0 memperbolehkan komersialisasi dengan atribusi, link lisensi dan penanda perubahan.

Keputusan: **candidate / REVIEW_REQUIRED untuk AINUN**, bukan approved. Catat model ID/revisi bobot dan tokenizer yang persis, SHA-256 seluruh artefak, dependency notice, voice prompt yang akan digunakan dan bukti CC0/izin, lalu lakukan legal review. Tidak ada dukungan Sunda yang dapat diklaim.

### 2. LEMAS-TTS — Indonesia, bukan Sunda

Sumber:
- https://huggingface.co/LEMAS-Project/LEMAS-TTS
- https://huggingface.co/datasets/LEMAS-Project/LEMAS-Dataset-train

Temuan:
- Model card menyebut 10 bahasa, termasuk Indonesia, tetapi tidak mencantumkan Sunda.
- Model dan dataset ditandai CC-BY-4.0. Dataset besar disusun dari berbagai sumber dan model card mengakui sumber dataset gabungan; periksa provenance per sumber sebelum redistribusi atau fine-tuning.
- Model tidak tersedia melalui Inference Provider pada halaman yang diperiksa. Ini bukan bukti kualitas atau kesiapan integrasi lokal.

Keputusan: **candidate untuk Indonesia saja / REVIEW_REQUIRED**. Lisensi CC-BY-4.0 mengizinkan komersial dengan atribusi, tetapi provenance dataset gabungan, revisi, artefak dan kesiapan runtime masih harus diverifikasi. Tidak menyelesaikan kebutuhan Sunda.

### 3. Jalak / OpenSLR SLR44 — kandidat Sunda dengan ShareAlike

Sumber:
- https://huggingface.co/maiaid/jalak-model
- https://huggingface.co/datasets/maleo-ai/jalak
- https://huggingface.co/datasets/anak10thn/jalak-slr44-sundanese-tts
- https://creativecommons.org/licenses/by-sa/4.0/

Temuan:
- Dataset Jalak menyatakan bahasa Indonesia, Jawa dan Sunda. Metadata dataset membedakan sumber: subset Sundanese dari OpenSLR SLR44 CC-BY-SA-4.0; subset Indonesia Wibowo dari LibriVox Indonesia CC0/public domain; entri Azure Ardi/Gadis adalah placeholder ToS-restricted dan tidak didistribusikan.
- Dataset SLR44 Sundanese yang diproses berisi 4.213 klip, 41 speaker, sekitar 5,4 jam. Teksnya berupa IPA, bukan ejaan biasa; pipeline fonemisasi menggunakan suara `id` sebagai pendekatan karena voice `su` tidak tersedia pada espeak-ng. Ini risiko kualitas/pelafalan yang wajib diuji, bukan sekadar persoalan lisensi.
- CC-BY-SA-4.0 memperbolehkan penggunaan dan adaptasi komersial, tetapi mewajibkan atribusi, tautan lisensi, penanda perubahan, serta ShareAlike bagi adaptasi yang didistribusikan.
- `maiaid/jalak-model` ditandai MIT, tetapi README/model card yang tampil kosong dan konfigurasi model memberi peringatan parsing. Deklarasi MIT pada checkpoint tidak dengan sendirinya membuktikan seluruh lineage dataset atau menghapus kewajiban atas data turunan.
- Dataset menyebut checkpoint Jalak sebagai pasangan, tetapi bukti publik yang diperiksa belum cukup untuk memetakan secara pasti versi checkpoint, training split, kontribusi masing-masing subset, dan kewajiban lisensi bobot turunannya.

Keputusan: **Sunda dataset candidate / model REVIEW_REQUIRED**. CC-BY-SA bukan larangan komersial; masalahnya adalah kewajiban ShareAlike dan provenance bobot belum diselesaikan. Jika dipilih, perlu keputusan legal eksplisit apakah distribusi model turunan akan mematuhi CC-BY-SA-4.0, serta verifikasi hak speaker dan model checkpoint yang tepat.

### 4. Qwen3-TTS Sundanese community fine-tune — Sunda

Sumber:
- https://huggingface.co/alkhrzmy/qwen3-tts-0.6b-sundanese
- https://www.openslr.org/44/
- https://creativecommons.org/licenses/by-sa/4.0/

Temuan:
- Fine-tune mengklaim Apache-2.0 pada model card, tetapi menyebut OpenSLR SLR44 CC-BY-SA-4.0 sebagai sumber data.
- Ada pertanyaan turunan/ShareAlike dan hak atas rekaman/speaker yang tidak terselesaikan oleh deklarasi Apache pada repositori model.
- Revisi model, tokenizer, bukti data lineage, atribusi final, dan evaluasi kualitas Sunda belum lengkap.

Keputusan: **REVIEW_REQUIRED; tidak disetujui untuk monetisasi atau distribusi bobot** sampai provenance dan dampak ShareAlike diperiksa. Status ini konsisten dengan manifest AINUN yang sudah ada.

### 5. TTS-Indonesia-Gratis / fork — Indonesia, Jawa, Sunda

Sumber:
- https://github.com/drat/TTS-Indonesia-Gratis
- https://github.com/samdgea/tts-indonesia

Temuan:
- README menyatakan ada suara Sunda, tetapi juga secara eksplisit menulis **“DO NOT USE FOR COMMERCIAL PURPOSES!”** untuk model.
- Lisensi MIT pada kode aplikasi tidak menggantikan larangan/ketentuan pada checkpoint dan data. Changelog menyebut campuran audiobook, sampel Azure TTS, dan data Sunda/Jawa; asal-usul dan izin komersial model belum jelas.

Keputusan: **EXCLUDE dari penggunaan komersial** sampai pemilik memberi izin tertulis yang mencakup bobot, data dan suara. Jangan menganggap lisensi MIT repositori sebagai izin model.

### 6. CSM-1B Indonesian fine-tune — Indonesia, provenance data tidak jelas

Sumber:
- https://huggingface.co/Ellbendls/csm-1b-indonesian-fine-tuned
- https://huggingface.co/unsloth/csm-1b
- https://huggingface.co/datasets/octava/indonesian-voice-transcription-1.1.85

Temuan:
- Model fine-tune menyatakan Apache-2.0, Indonesia, 81 speaker, dan dataset Octava.
- Base Unsloth CSM-1B juga ditandai Apache-2.0.
- Dataset Octava yang ditautkan tidak menampilkan lisensi yang dapat diverifikasi pada halaman/card yang diperiksa. README dataset kosong; hak atas rekaman dan speaker tidak dapat disimpulkan dari lisensi model.
- Tidak ada dukungan Sunda yang diklaim.

Keputusan: **REVIEW_REQUIRED / jangan dipakai komersial** sampai pemilik dataset membuktikan lisensi audio, hak speaker, dan provenance.

## Kesimpulan untuk registry AINUN

| Kebutuhan | Kandidat terdekat | Status |
|---|---|---|
| Indonesia, lokal, CPU-first | Laras + Pocket TTS Indonesian | REVIEW_REQUIRED; komersial dimungkinkan dengan CC-BY-4.0 dan atribusi |
| Indonesia, multilingual model | LEMAS-TTS | REVIEW_REQUIRED; CC-BY-4.0, bukan Sunda |
| Sunda | Jalak / SLR44 | REVIEW_REQUIRED; CC-BY-SA-4.0 dengan ShareAlike |
| Sunda | Qwen3-TTS community fine-tune | REVIEW_REQUIRED; deklarasi Apache tidak menyelesaikan SLR44 |
| Indonesia + Sunda sekaligus | Belum ada yang lolos seluruh bukti | NO APPROVED PROVIDER |

**Keputusan operasional:** pertahankan semua provider tetap `runtimeEnabled: false` dan `monetizedEligible: false` sampai bukti artefak spesifik, voice rights, dataset lineage, atribusi, review legal dan capability tests tersedia. Jangan menambah bahasa Sunda pada Laras atau provider lain hanya karena arsitekturnya extensible.

## Bukti yang wajib sebelum promosi

1. Model/checkpoint dan tokenizer revision yang immutable, dengan SHA-256.
2. Lisensi terpisah untuk kode, bobot, tokenizer, dataset, voice prompt dan dependency.
3. Dataset lineage per bahasa/speaker, termasuk lisensi asli dan izin komersial.
4. Hak rekaman, consent speaker, dan hak publisitas/privasi.
5. Atribusi final serta keputusan tertulis untuk kewajiban CC-BY-SA pada model turunan.
6. Review legal yang mencatat reviewer/tanggal/masa berlaku.
7. Uji bahasa native oleh penutur Indonesia dan Sunda, termasuk aksen, angka, nama, prosodi, dan kalimat panjang.
8. Verifikasi resource/hardware dan runtime terisolasi sebelum aktivasi.

Tidak ada model yang diunduh, dependency dipasang, runtime/service dijalankan, atau audio dihasilkan dalam audit ini.


---

## Audit mendalam Jalak, OpenSLR SLR44, dan Qwen3-TTS Sundanese (2026-12-01)

Status: **riset dokumenter saja; tidak mengubah manifest, provider registry, atau policy gate.**

### Temuan baru yang mengubah penilaian Jalak

Ada checkpoint turunan yang lebih jelas daripada `maiaid/jalak-model`:

- Model: https://huggingface.co/anak10thn/jalak-vits-multispeaker-slr44
- Revision awal yang menambahkan model card: `cc4d61247ef946aa39bc59f369500f863d13c3a3`.
- Model card menyatakan fine-tune dari `jalak-model` pretrained checkpoint (83 speakers) ditambah 41 speaker Sunda dari SLR44, total 124 speaker.
- Recipe: sekitar 12.6k klip lama + 4.2k klip SLR44, satu epoch, VITS/Coqui. Model card secara eksplisit menyatakan lisensi CC-BY-SA-4.0 diwarisi dari SLR44 dan lisensi model/dataset dasar juga berlaku.
- Dataset SLR44 tambahan: 4,213 klip, 41 speaker (20 perempuan, 21 laki-laki), sekitar 5.4 jam. Checkpoint menyatakan kualitas 41 speaker baru belum dievaluasi secara ketat; baru lolos sanity check non-silent/non-garbage. Input phoneme IPA; dokumentasi lama menyebut espeak `id`, dan commit lebih baru menyebut perbaikan ke `g2p-id`. Pinning versi harus dilakukan sebelum reproduksi.

**Temuan provenance kritis pada base checkpoint:**

- Dataset card `maleo-ai/jalak` menyatakan model dasar memiliki 83 speaker; dua speaker `ardi` dan `gadis` berasal dari sekitar 2.000 sampel Azure Neural TTS masing-masing. Sampel Azure itu tidak disertakan ulang di dataset karena ToS Azure membatasi redistribusi/penggunaan komersial, tetapi dataset card menyebut embedding keduanya tetap ada di pretrained `jalak-model`.
- Riwayat dataset card yang tersedia menyatakan `maiaid/jalak-model` pernah dideskripsikan sebagai byte-identical re-upload dari `Wikidepia/indonesian-tts` v1.2. README upstream Wikidepia v1.2 secara eksplisit menyatakan “DO NOT USE FOR COMMERCIAL PURPOSES” dan changelog menyebut fine-tune menggunakan audiobook, sekitar 2.000 sampel Azure TTS, serta data Javanese/Sundanese.
- Hal ini bertentangan dengan label MIT yang tampil pada halaman `maiaid/jalak-model` yang README-nya kosong dan config.json-nya invalid. Label MIT pada mirror tidak membuktikan hak untuk menghapus pembatasan yang dinyatakan upstream. Fine-tune `anak10thn/jalak-vits-multispeaker-slr44` mewarisi base 83-speaker itu; jadi **jangan gunakan checkpoint Jalak turunan ini untuk monetisasi** sampai lineage upstream, hak Azure, hak audiobook, dan izin komersial tertulis diselesaikan. Memisahkan speaker ID saja belum tentu menghilangkan pengaruh data Azure dari shared model weights.
- Status ini bukan kesimpulan bahwa semua model berbasis SLR44 dilarang komersial. Yang bermasalah adalah jalur checkpoint Jalak tertentu karena base modelnya memiliki jejak non-commercial/Azure yang belum bersih.

### OpenSLR SLR44: lisensi dan speaker rights

Sumber resmi OpenSLR menyebut SLR44 sebagai data TTS Sunda (su-ID), dikumpulkan Google bersama Universitas Pendidikan Indonesia, dan melisensikan dataset dengan CC BY-SA 4.0. Sumber resmi juga meminta sitasi paper SLTU 2018.

Ketentuan yang relevan:
- CC BY-SA 4.0 memberi izin komersial untuk materi berlisensi.
- Jika membagikan materi berlisensi, berikan atribusi, identifikasi perubahan, tautan lisensi, dan informasi hak cipta/disclaimer yang disediakan.
- Jika membagikan *Adapted Material*, lisensi adapter harus CC BY-SA 4.0 atau versi lebih baru / lisensi kompatibel BY-SA; jangan tambahkan pembatasan atau DRM yang mengurangi hak penerima.
- Hak moral, publisitas, privasi, dan hak kepribadian tidak otomatis diberikan oleh CC BY-SA. CC license hanya memberi hak yang memang dimiliki/licensable oleh pemberi lisensi.
- Mozilla Common Voice documentation saat ini menyatakan rekaman dan kalimat Common Voice dirilis CC0 serta kontributor menjamin kontribusinya sendiri dan tidak melanggar hak pihak ketiga. Namun halaman OpenSLR SLR44 secara spesifik menyatakan distribusi SLR44 di bawah CC BY-SA 4.0. Untuk kepatuhan operasional, perlakukan salinan SLR44 yang diunduh/digunakan sebagai CC BY-SA 4.0 dan jangan mengasumsikan CC0 Common Voice otomatis menggantikan ketentuan dataset SLR44.
- Bukti publik yang diperiksa tidak menyertakan daftar consent individual atau izin eksplisit voice-cloning/synthetic voice untuk 41 speaker. Lisensi audio tidak dengan sendirinya menyelesaikan hak publisitas/privasi/voice likeness. Minta pengelola dataset menjelaskan dasar consent dan ruang lingkup penggunaan suara untuk pelatihan dan sintesis komersial; jika tidak dapat dibuktikan, dapatkan consent baru dari speaker atau jangan gunakan speaker tersebut.

### Qwen3-TTS Sundanese: lineage dan lisensi

Model: https://huggingface.co/alkhrzmy/qwen3-tts-0.6b-sundanese

- Model card menyatakan base `Qwen/Qwen3-TTS-12Hz-0.6B-Base`, bahasa `su`, female-only OpenSLR SLR44, satu speaker label `sunda_speaker`, empat epoch, lr 1e-6, batch size 2.
- Qwen3-TTS base repo dan base checkpoint menyatakan Apache-2.0. Apache-2.0 pada base mengizinkan penggunaan komersial sesuai syarat lisensinya.
- Fine-tune di Hugging Face diberi label Apache-2.0, tetapi training data yang dinyatakan adalah SLR44 CC BY-SA 4.0. Deklarasi Apache oleh uploader tidak dapat dengan sendirinya meniadakan kewajiban yang mungkin melekat pada materi turunan CC BY-SA.
- Apakah bobot hasil training merupakan Adapted Material dalam pengertian hukum CC BY-SA bergantung pada fakta dan analisis hukum; jangan menganggap otomatis pasti atau otomatis tidak. Sampai ada opini hukum dan bukti chain-of-title, anggap **REVIEW_REQUIRED / jangan distribusikan atau monetisasi**.
- Model card mengutip paper SLR44, tetapi tidak mencatat immutable revision/hash dataset, commit training code, hash bobot/tokenizer final, split/clip IDs, consent speaker, atau atribusi final yang siap dibawa ke distribusi. Contoh kode di model card juga tampak salah merujuk model ID `...indonesian` dan `language="auto"`, sehingga recipe yang dipublikasikan belum cukup reproducible.
- SLR44 female-only subset berarti hanya ada satu voice identity yang dinyatakan, bukan bukti dukungan multi-speaker Sunda.

### Jalur komersial yang patuh — opsi yang disarankan

**Opsi A — bangun model Sunda baru dari basis bersih (paling direkomendasikan):**
1. Jangan gunakan checkpoint Jalak yang mewarisi Wikidepia v1.2 / Azure.
2. Pilih arsitektur/base model dengan lisensi komersial jelas dan provenance bersih; audit bobot, tokenizer, code, dependency secara terpisah.
3. Gunakan SLR44 hanya setelah mengarsipkan license text, paper attribution, revision, checksum, dan memperoleh klarifikasi tertulis dari pengelola mengenai hak penggunaan rekaman untuk model training/synthetic voice serta status consent speaker.
4. Jika tetap menggunakan SLR44 CC BY-SA, minta legal counsel menentukan apakah bobot hasil training adalah Adapted Material. Jika ya, distribusikan model turunan di bawah CC BY-SA-compatible terms, tampilkan atribusi/perubahan dan jangan menerapkan DRM/terms tambahan yang membatasi hak penerima. Jangan menjanjikan distribusi proprietary/closed weights.
5. Untuk voice identity yang dipasarkan sebagai suara khas, minta persetujuan tertulis speaker yang mencakup training, cloning/synthesis, penggunaan komersial, distribusi hasil, wilayah, durasi, revocation/takedown, dan mekanisme kompensasi bila relevan.
6. Uji oleh penutur asli Sunda pada ortografi baku dan loma/lemes, angka, nama, code-switching, prosodi, serta variasi dialek; data SLR44 yang ada memakai IPA, dan preprocessing espeak `id`/g2p perlu divalidasi oleh ahli fonologi Sunda.

**Opsi B — dapatkan lisensi komersial tertulis yang lebih luas:**
- Minta pemegang hak dataset/model dan pihak yang relevan mengonfirmasi hak pelatihan, distribusi bobot, penggunaan suara sintetis komersial, dan apakah mereka memberi izin alternatif terhadap kewajiban ShareAlike.
- Untuk Jalak, izin harus mencakup base Wikidepia v1.2, audiobook, Azure synthetic samples/terms, serta SLR44; satu surat dari uploader mirror saja tidak cukup bila dia bukan pemegang hak semua komponen.

**Opsi C — dataset baru dengan consent langsung (jalur paling bersih jangka panjang):**
- Rekam penutur Sunda secara sukarela dengan perjanjian tertulis yang secara eksplisit mengizinkan pelatihan TTS, voice likeness/synthesis, komersialisasi, distribusi bobot, dan atribusi/kompensasi yang disepakati.
- Lisensikan teks dan audio dengan izin yang kompatibel dengan tujuan bisnis; simpan release form, identitas legal secara aman, consent timestamp, checksum, speaker pseudonym, dan data withdrawal policy.
- Ini menghindari ketergantungan pada chain-of-title dataset publik yang tidak lengkap, tetapi membutuhkan proses perekrutan dan dokumentasi.

### Keputusan final audit

| Komponen | Keputusan |
|---|---|
| OpenSLR SLR44 dataset | Komersial dimungkinkan di bawah CC BY-SA 4.0 dengan atribusi/ShareAlike; speaker publicity/privacy/voice-synthesis consent belum dibuktikan oleh halaman publik |
| `maiaid/jalak-model` | Jangan monetisasi; mirror MIT label tidak menyelesaikan upstream lineage dan non-commercial/Azure evidence |
| `anak10thn/jalak-vits-multispeaker-slr44` | Jangan monetisasi/distribusikan sebelum base lineage + Azure + audiobook rights diselesaikan; SLR44 menambah kewajiban BY-SA |
| `alkhrzmy/qwen3-tts-0.6b-sundanese` | REVIEW_REQUIRED; base Apache-2.0, tetapi fine-tune Apache label tidak menyelesaikan SLR44 BY-SA dan speaker rights |
| Jalur yang disarankan | Model baru dari base bersih + data SLR44 setelah klarifikasi/consent, atau dataset baru dengan consent eksplisit |

**Tidak ada perubahan pada AINUN manifest/provider registry/status.** Tidak ada model diunduh, dependency dipasang, runtime dijalankan, atau audio dihasilkan. Tidak ada merge/deployment/release. Ini adalah audit bukti publik, bukan opini hukum.
