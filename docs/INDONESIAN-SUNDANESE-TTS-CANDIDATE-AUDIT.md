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
