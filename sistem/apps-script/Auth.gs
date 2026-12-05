/**
 * Auth.gs — kata laluan (Teknik #2), sesi (Teknik #3), role (Teknik #4), had login (Teknik #5).
 */

const ITERASI_HASH = 1000; // dinaikkan = lebih sukar diteka, tetapi login lebih perlahan

/**
 * Teknik #2: hash kata laluan = SHA-256 berulang (salt + kata laluan + pepper).
 * Format simpanan: v1$<iterasi>$<hex>
 */
function hashKataLaluan_(kataLaluan, salt, iterasi) {
  const n = iterasi || ITERASI_HASH;
  const sha = Utilities.DigestAlgorithm.SHA_256;
  let b = Utilities.computeDigest(sha, salt + ':' + kataLaluan + ':' + prop_('PEPPER'), Utilities.Charset.UTF_8);
  for (let i = 1; i < n; i++) b = Utilities.computeDigest(sha, b);
  return 'v1$' + n + '$' + hex_(b);
}

function semakKataLaluan_(kataLaluan, salt, simpanan) {
  const bahagian = String(simpanan || '').split('$');
  if (bahagian.length !== 3 || bahagian[0] !== 'v1') return false;
  return samaSelamat_(hashKataLaluan_(kataLaluan, salt, Number(bahagian[1])), String(simpanan));
}

/** Bandingan masa-tetap (tidak bocor maklumat melalui masa). */
function samaSelamat_(a, b) {
  if (a.length !== b.length) return false;
  let beza = 0;
  for (let i = 0; i < a.length; i++) beza |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return beza === 0;
}

/** Peraturan kata laluan baharu. */
function sahkanKataLaluanBaru_(baru, telefon) {
  if (typeof baru !== 'string' || baru.length < 8) throw new RalatPengguna('Kata laluan mesti sekurang-kurangnya 8 aksara.');
  if (baru.length > 100) throw new RalatPengguna('Kata laluan terlalu panjang.');
  if (!/[A-Za-z]/.test(baru) || !/[0-9]/.test(baru)) throw new RalatPengguna('Kata laluan mesti ada huruf dan nombor.');
  if (telefon && baru.replace(/\D/g, '').indexOf(String(telefon).slice(-7)) >= 0) {
    throw new RalatPengguna('Jangan guna nombor telefon sebagai kata laluan.');
  }
}

/** Tetapkan kata laluan (salt baharu setiap kali). */
function tetapKataLaluan_(baris, kataLaluan, perluTukar) {
  const salt = rawakHex_(32);
  kemaskini_('Akaun', baris, {
    Salt: salt,
    Hash: hashKataLaluan_(kataLaluan, salt),
    PerluTukarKataLaluan: perluTukar ? 'YA' : 'TIDAK',
    CubaanGagal: 0,
    KunciSehingga: ''
  });
}

// ---------------------------------------------------------------- LOGIN

function login_(telefonInput, kataLaluan) {
  const SALAH = 'Nombor telefon atau kata laluan salah.';
  if (typeof kataLaluan !== 'string' || !kataLaluan || kataLaluan.length > 100) throw new RalatPengguna(SALAH);
  const telefon = normalTelefon_(telefonInput);
  if (!telefon) throw new RalatPengguna(SALAH);

  // Teknik #5 (lapisan 1): had cubaan ikut nombor telefon, 10 kali / 10 minit
  const cache = CacheService.getScriptCache();
  const kunciCache = 'login_' + telefon;
  const bil = Number(cache.get(kunciCache) || 0);
  if (bil >= 10) throw new RalatPengguna('Terlalu banyak cubaan. Cuba lagi selepas 10 minit.');
  cache.put(kunciCache, String(bil + 1), 600);

  return denganKunci_(function () {
    const akaun = cari_('Akaun', 'Telefon', telefon);
    if (!akaun || akaun.Status !== 'Aktif') {
      hashKataLaluan_(kataLaluan, 'tiada'); // masa respons sama, tidak dedahkan akaun wujud atau tidak
      throw new RalatPengguna(SALAH);
    }

    // Teknik #5 (lapisan 2): akaun dikunci selepas beberapa kali salah
    const kunciSehingga = ms_(akaun.KunciSehingga);
    if (kunciSehingga > Date.now()) {
      const minit = Math.ceil((kunciSehingga - Date.now()) / 60000);
      throw new RalatPengguna('Akaun dikunci sementara. Cuba lagi selepas ' + minit + ' minit.');
    }

    if (!semakKataLaluan_(kataLaluan, String(akaun.Salt), akaun.Hash)) {
      const gagal = Number(akaun.CubaanGagal || 0) + 1;
      const had = tetapanNombor_('HAD_CUBAAN_LOGIN', 5);
      if (gagal >= had) {
        kemaskini_('Akaun', akaun._baris, {
          CubaanGagal: 0,
          KunciSehingga: masaKini_(tetapanNombor_('TEMPOH_KUNCI_MINIT', 15))
        });
        catatLog_(akaun.AkaunID, 'LOGIN_DIKUNCI', had + ' kali salah');
      } else {
        kemaskini_('Akaun', akaun._baris, { CubaanGagal: gagal });
      }
      throw new RalatPengguna(SALAH);
    }

    kemaskini_('Akaun', akaun._baris, { CubaanGagal: 0, KunciSehingga: '', LoginTerakhir: masaKini_() });
    cache.remove(kunciCache);
    bersihSesiTamat_();
    const token = buatSesi_(akaun);
    catatLog_(akaun.AkaunID, 'LOGIN', '');
    return {
      token: token,
      nama: String(akaun.Nama),
      role: String(akaun.Role),
      bahasa: bahasaAkaun_(akaun),
      perluTukarKataLaluan: akaun.PerluTukarKataLaluan === 'YA'
    };
  });
}

// ---------------------------------------------------------------- SESI

/** Teknik #3: token rawak. Sheet hanya simpan HASH token, bukan token sebenar. */
function hashToken_(token) {
  return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(token), Utilities.Charset.UTF_8));
}

function buatSesi_(akaun) {
  const token = rawakHex_(64);
  const jam = tetapanNombor_('TTL_SESI_JAM', 8);
  tambah_('Sesi', {
    TokenHash: hashToken_(token),
    AkaunID: akaun.AkaunID,
    Role: akaun.Role,
    DibuatPada: masaKini_(),
    TamatPada: masaKini_(jam * 60)
  });
  return token;
}

/** Pulangkan baris sesi jika token sah dan belum tamat; jika tidak, null. */
function semakSesi_(token) {
  if (typeof token !== 'string' || !/^[0-9a-f]{64}$/.test(token)) return null;
  const sesi = cari_('Sesi', 'TokenHash', hashToken_(token));
  if (!sesi || ms_(sesi.TamatPada) <= Date.now()) return null;
  return sesi;
}

/**
 * Teknik #3 + #4: WAJIB dipanggil pada setiap tindakan yang dilindungi.
 * Semak token → semak akaun masih Aktif → semak role dibenarkan.
 * Pulangkan { akaun, sesi }.
 */
function perlukanSesi_(token, roleDibenarkan, benarkanSebelumTukar) {
  const sesi = semakSesi_(token);
  if (!sesi) throw new RalatPengguna('Sesi tamat. Sila log masuk semula.', 'SESI_TAMAT');
  const akaun = cari_('Akaun', 'AkaunID', sesi.AkaunID);
  if (!akaun || akaun.Status !== 'Aktif') {
    batalSemuaSesi_(sesi.AkaunID);
    throw new RalatPengguna('Sesi tamat. Sila log masuk semula.', 'SESI_TAMAT');
  }
  // Role diambil daripada Akaun (pelayan), bukan daripada apa yang dihantar pelayar
  if (roleDibenarkan && roleDibenarkan.indexOf(String(akaun.Role)) < 0) {
    throw new RalatPengguna('Anda tiada kebenaran untuk tindakan ini.', 'TIADA_KEBENARAN');
  }
  if (akaun.PerluTukarKataLaluan === 'YA' && !benarkanSebelumTukar) {
    throw new RalatPengguna('Sila tukar kata laluan sementara dahulu.', 'PERLU_TUKAR');
  }
  return { akaun: akaun, sesi: sesi };
}

function logout_(token) {
  const sesi = semakSesi_(token);
  if (!sesi) return true;
  denganKunci_(function () {
    padamJika_('Sesi', function (s) { return s.TokenHash === sesi.TokenHash; });
  });
  catatLog_(sesi.AkaunID, 'LOGOUT', '');
  return true;
}

/** Batalkan semua sesi satu akaun (contoh: dinyahaktif atau kata laluan direset). */
function batalSemuaSesi_(akaunId, kecualiTokenHash) {
  return padamJika_('Sesi', function (s) {
    return s.AkaunID === akaunId && s.TokenHash !== kecualiTokenHash;
  });
}

function bersihSesiTamat_() {
  const kini = Date.now();
  return padamJika_('Sesi', function (s) { return ms_(s.TamatPada) <= kini; });
}

// ---------------------------------------------------------------- TUKAR KATA LALUAN

function tukarKataLaluan_(ctx, data) {
  const lama = data.kataLaluanLama;
  const baru = data.kataLaluanBaru;
  if (typeof lama !== 'string' || !semakKataLaluan_(lama, String(ctx.akaun.Salt), ctx.akaun.Hash)) {
    throw new RalatPengguna('Kata laluan semasa salah.');
  }
  sahkanKataLaluanBaru_(baru, ctx.akaun.Telefon);
  if (baru === lama) throw new RalatPengguna('Kata laluan baharu mesti berbeza.');
  denganKunci_(function () {
    tetapKataLaluan_(ctx.akaun._baris, baru, false);
    batalSemuaSesi_(ctx.akaun.AkaunID, ctx.sesi.TokenHash); // sesi lain (peranti lain) dibatalkan
  });
  catatLog_(ctx.akaun.AkaunID, 'TUKAR_KATA_LALUAN', '');
  return true;
}
