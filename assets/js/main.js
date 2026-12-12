/* =========================================================
   GM Barbershop (Ganteng Maksimal) - JavaScript Tahap 1
   - Mobile navigation toggle
   - Pencarian layanan & filter jadwal (client-side)
   - Validasi formulir booking (nama, email, angka HP, tanggal, jam)
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Toggle Navbar Mobile
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  // 2. Pencarian Layanan di layanan.html
  const searchService = document.getElementById('searchService');
  const serviceCards = document.querySelectorAll('.service-card');
  const emptyServiceMsg = document.getElementById('emptyServiceMsg');

  if (searchService && serviceCards.length > 0) {
    searchService.addEventListener('input', () => {
      const keyword = searchService.value.trim().toLowerCase();
      let visibleCount = 0;

      serviceCards.forEach((card) => {
        const text = card.textContent.toLowerCase();
        const match = text.includes(keyword);
        card.style.display = match ? 'flex' : 'none';
        if (match) visibleCount++;
      });

      if (emptyServiceMsg) {
        emptyServiceMsg.classList.toggle('hidden', visibleCount > 0);
      }
    });
  }

  // 3. Filter Jadwal Harian di jadwal.html
  const filterSearch = document.getElementById('filterSearch');
  const filterStatus = document.getElementById('filterStatus');
  const scheduleRows = document.querySelectorAll('#scheduleBody tr');
  const emptyScheduleMsg = document.getElementById('emptyScheduleMsg');

  function applyScheduleFilter() {
    if (scheduleRows.length === 0) return;
    const keyword = (filterSearch?.value || '').trim().toLowerCase();
    const status = filterStatus?.value || '';
    let visible = 0;

    scheduleRows.forEach((row) => {
      const rowText = row.textContent.toLowerCase();
      const rowStatus = row.getAttribute('data-status') || '';
      const matchKeyword = rowText.includes(keyword);
      const matchStatus = status === '' || rowStatus === status;
      const show = matchKeyword && matchStatus;
      row.style.display = show ? '' : 'none';
      if (show) visible++;
    });

    if (emptyScheduleMsg) {
      emptyScheduleMsg.classList.toggle('hidden', visible > 0);
    }
  }

  if (filterSearch) filterSearch.addEventListener('input', applyScheduleFilter);
  if (filterStatus) filterStatus.addEventListener('change', applyScheduleFilter);

  // 4. Pre-fill pilihan layanan & capster dari parameter URL di booking.html
  const params = new URLSearchParams(window.location.search);

  const layananSelect = document.getElementById('layanan');
  if (layananSelect) {
    const chosen = params.get('layanan');
    if (chosen) {
      Array.from(layananSelect.options).forEach((opt) => {
        if (opt.value.toLowerCase() === chosen.toLowerCase()) {
          layananSelect.value = opt.value;
        }
      });
    }
  }

  const capsterSelect = document.getElementById('capster');
  if (capsterSelect) {
    const chosenCapster = params.get('capster');
    if (chosenCapster) {
      Array.from(capsterSelect.options).forEach((opt) => {
        if (opt.value.toLowerCase() === chosenCapster.toLowerCase()) {
          capsterSelect.value = opt.value;
        }
      });
    }
  }

  // Set tanggal minimum hari ini pada input tanggal booking
  const tanggalInput = document.getElementById('tanggal');
  if (tanggalInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    tanggalInput.min = `${yyyy}-${mm}-${dd}`;
    if (!tanggalInput.value) {
      tanggalInput.value = `${yyyy}-${mm}-${dd}`;
    }
  }

  // 5. Validasi Formulir Booking di booking.html
  const bookingForm = document.getElementById('bookingForm');
  const bookingResult = document.getElementById('bookingResult');

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const fields = {
        nama: document.getElementById('nama'),
        email: document.getElementById('email'),
        no_hp: document.getElementById('no_hp'),
        layanan: document.getElementById('layanan'),
        capster: document.getElementById('capster'),
        tanggal: document.getElementById('tanggal'),
        jam: document.getElementById('jam'),
      };

      const errors = {};
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const phoneRegex = /^[0-9]{10,15}$/;

      // Reset error sebelumnya
      Object.keys(fields).forEach((key) => {
        fields[key].classList.remove('is-invalid');
        const errEl = document.getElementById(`err-${key}`);
        if (errEl) errEl.textContent = '';
      });

      if (fields.nama.value.trim().length < 3) {
        errors.nama = 'Nama lengkap wajib diisi minimal 3 karakter.';
      }
      if (!emailRegex.test(fields.email.value.trim())) {
        errors.email = 'Format email tidak valid (contoh: budi@email.com).';
      }
      if (!phoneRegex.test(fields.no_hp.value.trim())) {
        errors.no_hp = 'Nomor HP harus berupa angka (10–15 digit, tanpa spasi/tanda hubung).';
      }
      if (!fields.layanan.value) {
        errors.layanan = 'Silakan pilih layanan barbershop terlebih dahulu.';
      }
      if (!fields.capster.value) {
        errors.capster = 'Silakan pilih capster favoritmu terlebih dahulu.';
      }
      if (!fields.tanggal.value) {
        errors.tanggal = 'Tanggal booking wajib dipilih.';
      }
      if (!fields.jam.value) {
        errors.jam = 'Jam booking wajib dipilih.';
      }

      if (Object.keys(errors).length > 0) {
        Object.entries(errors).forEach(([key, msg]) => {
          fields[key].classList.add('is-invalid');
          const errEl = document.getElementById(`err-${key}`);
          if (errEl) errEl.textContent = msg;
        });

        if (bookingResult) {
          bookingResult.className = 'alert alert-danger';
          bookingResult.innerHTML = '<strong>Validasi gagal!</strong> Periksa kembali kolom yang ditandai merah.';
        }
        return;
      }

      // Jika lolos validasi
      const catatan = document.getElementById('catatan')?.value.trim() || '-';
      if (bookingResult) {
        bookingResult.className = 'alert alert-success';
        bookingResult.innerHTML = `
          <strong>Booking Berhasil Terkonfirmasi!</strong><br>
          Terima kasih <strong>${escapeHtml(fields.nama.value.trim())}</strong>, jadwal <strong>${escapeHtml(fields.layanan.value)}</strong>
          bersama <strong>${escapeHtml(fields.capster.value)}</strong> pada <strong>${escapeHtml(fields.tanggal.value)}</strong>
          pukul <strong>${escapeHtml(fields.jam.value)} WIB</strong> telah tercatat.
          <br><small>Catatan: ${escapeHtml(catatan)} — Sampai jumpa di GM Barbershop!</small>
        `;
      }

      bookingForm.reset();
      if (tanggalInput && tanggalInput.min) {
        tanggalInput.value = tanggalInput.min;
      }
    });
  }
});

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
