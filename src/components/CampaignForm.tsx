import { CampaignInfo } from '../types/evaluation';

interface CampaignFormProps {
  campaign: CampaignInfo;
  onChange: (updated: CampaignInfo) => void;
}

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 bg-[#FAFAFA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-yellow-400/60 focus:border-zinc-950 transition-all';

export function CampaignForm({ campaign, onChange }: CampaignFormProps) {
  const handleDateChange = (field: 'startDate' | 'endDate', value: string) => {
    const next = { ...campaign, [field]: value };
    if (next.startDate && next.endDate) {
      const fmt = (d: string) => {
        const parsed = new Date(`${d}T00:00:00`);
        return Number.isNaN(parsed.getTime())
          ? d
          : parsed.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
      };
      next.periodLabel = `${fmt(next.startDate)} – ${fmt(next.endDate)}`;
    }
    onChange(next);
  };

  return (
    <div className="bg-white rounded-2xl border border-zinc-200/90 p-6 sm:p-7 space-y-6 shadow-[0_1px_2px_rgba(9,9,11,0.04)]">
      <div className="border-b border-zinc-100 pb-4">
        <h2 className="text-base font-bold text-zinc-950">
          Dokumen Identitas &amp; Tujuan Kampanye Kehumasan
        </h2>
        <p className="text-xs text-zinc-500 mt-1">
          Lengkapi seluruh informasi dasar kampanye yang akan menjadi BAB I pada laporan evaluasi akhir.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="campaign-name" className="block text-xs font-semibold text-zinc-800 mb-1.5">
            Nama Kampanye Kehumasan <span className="text-red-600">*</span>
          </label>
          <input
            id="campaign-name"
            type="text"
            value={campaign.name}
            onChange={(e) => onChange({ ...campaign, name: e.target.value })}
            placeholder="Contoh: Kampanye Kota Bersih & Nol Sampah Plastik 2026"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="campaign-org" className="block text-xs font-semibold text-zinc-800 mb-1.5">
            Nama Organisasi atau Instansi <span className="text-red-600">*</span>
          </label>
          <input
            id="campaign-org"
            type="text"
            value={campaign.organization}
            onChange={(e) => onChange({ ...campaign, organization: e.target.value })}
            placeholder="Contoh: Biro Humas & Komunikasi Publik"
            className={INPUT_CLASS}
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="campaign-objective" className="block text-xs font-semibold text-zinc-800 mb-1.5">
            Tujuan Kampanye <span className="text-red-600">*</span>
          </label>
          <textarea
            id="campaign-objective"
            rows={3}
            value={campaign.objective}
            onChange={(e) => onChange({ ...campaign, objective: e.target.value })}
            placeholder="Jelaskan tujuan komunikasi strategis yang ingin dicapai dari pelaksanaan kampanye ini..."
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="campaign-audience" className="block text-xs font-semibold text-zinc-800 mb-1.5">
            Sasaran atau Target Audiens <span className="text-red-600">*</span>
          </label>
          <textarea
            id="campaign-audience"
            rows={3}
            value={campaign.targetAudience}
            onChange={(e) => onChange({ ...campaign, targetAudience: e.target.value })}
            placeholder="Contoh: Mahasiswa, komunitas lokal, media massa nasional, dan masyarakat usia 18–45 tahun."
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="campaign-start" className="block text-xs font-semibold text-zinc-800 mb-1.5">
                Tanggal Mulai <span className="text-red-600">*</span>
              </label>
              <input
                id="campaign-start"
                type="date"
                value={campaign.startDate}
                onChange={(e) => handleDateChange('startDate', e.target.value)}
                className={`${INPUT_CLASS} font-mono`}
              />
            </div>
            <div>
              <label htmlFor="campaign-end" className="block text-xs font-semibold text-zinc-800 mb-1.5">
                Tanggal Selesai <span className="text-red-600">*</span>
              </label>
              <input
                id="campaign-end"
                type="date"
                value={campaign.endDate}
                onChange={(e) => handleDateChange('endDate', e.target.value)}
                className={`${INPUT_CLASS} font-mono`}
              />
            </div>
          </div>
          <div>
            <label htmlFor="campaign-period" className="block text-xs font-semibold text-zinc-800 mb-1">
              Keterangan Periode Pelaksanaan
            </label>
            <input
              id="campaign-period"
              type="text"
              value={campaign.periodLabel}
              onChange={(e) => onChange({ ...campaign, periodLabel: e.target.value })}
              placeholder="Otomatis terisi saat memilih tanggal atau ketik manual"
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-zinc-200 bg-[#FAFAF8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-yellow-400/60 focus:border-zinc-950 transition-all"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="campaign-criteria" className="block text-xs font-semibold text-zinc-800 mb-1.5">
            Indikator Keberhasilan Kampanye <span className="text-red-600">*</span>
          </label>
          <textarea
            id="campaign-criteria"
            rows={2}
            value={campaign.successCriteria}
            onChange={(e) => onChange({ ...campaign, successCriteria: e.target.value })}
            placeholder="Contoh: Seluruh target KPI Output, Outtakes, dan Outcomes mencapai minimal 100% sesuai standar evaluasi."
            className={INPUT_CLASS}
          />
        </div>
      </div>
    </div>
  );
}
