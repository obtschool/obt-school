// ... existing code ...
import {
  ArrowLeft,
  CheckCircle,
  Download,
  Search,
  Trash2,
  X
} from 'lucide-react';
import AdminDonationsTab from './components/AdminDonationsTab';
// ... existing code ...
  const handleResetDonationFilters = () => {
    setDonationFilterYear('all');
    setDonationFilterMonth('all');
    setDonationFilterStatus('all');
    setDonationSearch('');
    setDonationSort('date_desc');
  };

  // --------------------------------------------------------------------------
  // CÁLCULOS DERIVADOS (PROGRESSO POR MÓDULO, FILTROS E PERFIL)
  // --------------------------------------------------------------------------
  const publicModules = useMemo(
    () =>
      modules
        .filter((m) => m.is_published !== false)
        .sort((a, b) => (a.order_index || 0) - (b.order_index || 0)),
    [modules]
  );

  const publicNews = useMemo(
    () =>
      newsList
        .filter((n) => n.is_published !== false)
        .sort((a, b) => (a.order_index || 0) - (b.order_index || 0)),
    [newsList]
  );

  const moduleProgressMap = useMemo(() => {
    const map = {};
    modules.forEach((mod) => {
      const modLessons = lessons.filter(
        (l) => l.module_id === mod.id && l.is_published !== false
      );
      const total = modLessons.length;
      if (total === 0) {
        map[mod.id] = { total: 0, completed: 0, percent: 0, status: 'soon' };
        return;
      }

      let completed = 0;
      let started = 0;
      modLessons.forEach((lesson) => {
        const p = userProgress[lesson.id];
        if (p?.status === 'completed') {
          completed += 1;
          started += 1;
        } else if (p?.status === 'in_progress' || p?.dynamic_completed) {
          started += 1;
        }
      });

      const percent = Math.round((completed / total) * 100);
      let status = 'not_started';
      if (completed === total) status = 'completed';
      else if (started > 0) status = 'in_progress';

      map[mod.id] = { total, completed, percent, status };
    });
    return map;
  }, [modules, lessons, userProgress]);

  const dashboardSummary = useMemo(() => {
    let inProgress = 0;
    let completed = 0;
    publicModules.forEach((mod) => {
      const status = moduleProgressMap[mod.id]?.status;
      if (status === 'completed') completed += 1;
      else if (status === 'in_progress') inProgress += 1;
    });
    return {
      total: publicModules.length,
      inProgress,
      completed
    };
  }, [publicModules, moduleProgressMap]);

  const activeModule = useMemo(
    () => modules.find((m) => m.id === selectedModuleId) || null,
    [modules, selectedModuleId]
  );

  const activeModuleLessons = useMemo(
    () =>
      lessons
        .filter((l) => l.module_id === selectedModuleId && l.is_published !== false)
        .sort((a, b) => (a.order_index || 0) - (b.order_index || 0)),
    [lessons, selectedModuleId]
  );

  const currentLesson = useMemo(() => {
    if (!activeModuleLessons.length) return null;
    return (
      activeModuleLessons.find((l) => l.id === selectedLessonId) ||
      activeModuleLessons[0]
    );
  }, [activeModuleLessons, selectedLessonId]);

  const currentLessonQuestions = useMemo(() => {
    if (!currentLesson?.id) return [];
    return questions
      .filter((q) => q.lesson_id === currentLesson.id)
      .sort(
        (a, b) =>
          (new Date(b.created_at || 0).getTime() || 0) -
          (new Date(a.created_at || 0).getTime() || 0)
      );
  }, [questions, currentLesson]);

  const currentLessonMaterials = useMemo(() => {
    if (!currentLesson?.id) return [];
    return materials.filter((m) => m.lesson_id === currentLesson.id);
  }, [materials, currentLesson]);

  const adminActiveModule = useMemo(
    () => modules.find((m) => m.id === adminSelectedModuleId) || null,
    [modules, adminSelectedModuleId]
  );

  const adminModuleLessons = useMemo(() => {
    if (!adminSelectedModuleId) return [];
    return lessons
      .filter((l) => l.module_id === adminSelectedModuleId)
      .sort((a, b) => (a.order_index || 0) - (b.order_index || 0));
  }, [lessons, adminSelectedModuleId]);

  const pendingUsersCount = useMemo(
    () => usersList.filter((u) => !isUserApproved(u)).length,
    [usersList]
  );

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return usersList.filter((u) => {
      const approved = isUserApproved(u);
      if (userFilter === 'pending' && approved) return false;
      if (userFilter === 'approved' && !approved) return false;
      if (q) {
        const matchName = (u.full_name || '').toLowerCase().includes(q);
        const matchEmail = (u.email || '').toLowerCase().includes(q);
        const matchBase = (u.ywam_base || '').toLowerCase().includes(q);
        const matchCountry = (u.country || '').toLowerCase().includes(q);
        if (!matchName && !matchEmail && !matchBase && !matchCountry) return false;
      }
      return true;
    });
  }, [usersList, userFilter, userSearch]);

  const hasIncompleteProfile = useMemo(() => {
    if (!currentUser) return false;
    return (
      !String(currentUser.country || '').trim() ||
      !String(currentUser.avatar_url || '').trim()
    );
  }, [currentUser]);

  const availableDonationYears = useMemo(() => {
    const yearSet = new Set([new Date().getFullYear()]);
    (donationsList || []).forEach((don) => {
      const parsed = don?.created_at ? new Date(don.created_at) : null;
      if (parsed && !Number.isNaN(parsed.getTime())) {
        yearSet.add(parsed.getFullYear());
      }
    });
    return Array.from(yearSet).sort((a, b) => b - a);
  }, [donationsList]);

  // --------------------------------------------------------------------------
  // COMPONENTE INTERNO: ABA DE OFERTAS
  // --------------------------------------------------------------------------
  const AdminDonationsTab = () => {
    const [refreshing, setRefreshing] = useState(false);
    const [busyId, setBusyId] = useState(null);
    const [loadError, setLoadError] = useState('');
    const [confirmDialog, setConfirmDialog] = useState(null);

    const isConfirmed = (don) => Boolean(don?.is_confirmed);

    const formatCurrency = (amount = 0, currency = 'BRL') => {
      const code = String(currency || 'BRL').toUpperCase();
      try {
        return new Intl.NumberFormat(code === 'BRL' ? 'pt-BR' : 'en-US', {
          style: 'currency',
          currency: code
        }).format(Number(amount || 0));
      } catch {
        return `${code} ${Number(amount || 0).toFixed(2)}`;
      }
    };

    const formatDateShort = (iso) => {
      if (!iso) return '—';
      try {
        return new Date(iso).toLocaleDateString(lang === 'pt' ? 'pt-BR' : 'en-US', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        });
      } catch {
        return '—';
      }
    };

    const formatDateCompact = (iso) => {
      if (!iso) return '—';
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '—';
      return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    };

    const filteredDonations = useMemo(() => {
      const q = (donationSearch || '').trim().toLowerCase();
      const list = (donationsList || []).filter((don) => {
        const d = don?.created_at ? new Date(don.created_at) : null;
        const valid = d && !Number.isNaN(d.getTime());
        if (donationFilterYear !== 'all' && (!valid || String(d.getFullYear()) !== donationFilterYear)) {
          return false;
        }
        if (donationFilterMonth !== 'all' && (!valid || String(d.getMonth() + 1) !== donationFilterMonth)) {
          return false;
        }
        const confirmed = isConfirmed(don);
        if (donationFilterStatus === 'confirmed' && !confirmed) return false;
        if (donationFilterStatus === 'pending' && confirmed) return false;
        if (q) {
          const matchName = (don.donor_name || '').toLowerCase().includes(q);
          const matchEmail = (don.donor_email || '').toLowerCase().includes(q);
          if (!matchName && !matchEmail) return false;
        }
        return true;
      });

      return list.slice().sort((a, b) => {
        const aTime = a?.created_at ? new Date(a.created_at).getTime() || 0 : 0;
        const bTime = b?.created_at ? new Date(b.created_at).getTime() || 0 : 0;
        const aAmt = Number(a?.amount || 0);
        const bAmt = Number(b?.amount || 0);
        const aName = (a?.donor_name || 'Apoiador Anônimo').trim();
        const bName = (b?.donor_name || 'Apoiador Anônimo').trim();
        const aConf = isConfirmed(a);
        const bConf = isConfirmed(b);

        switch (donationSort) {
          case 'date_asc':
            return aTime - bTime;
          case 'amount_desc':
            return bAmt - aAmt || bTime - aTime;
          case 'amount_asc':
            return aAmt - bAmt || bTime - aTime;
          case 'name_asc':
            return aName.localeCompare(bName, 'pt-BR') || bTime - aTime;
          case 'name_desc':
            return bName.localeCompare(aName, 'pt-BR') || bTime - aTime;
          case 'status_pending':
            return Number(aConf) - Number(bConf) || bTime - aTime;
          case 'status_confirmed':
            return Number(bConf) - Number(aConf) || bTime - aTime;
          case 'date_desc':
          default:
            return bTime - aTime;
        }
      });
    }, [
      donationsList,
      donationFilterYear,
      donationFilterMonth,
      donationFilterStatus,
      donationSearch,
      donationSort
    ]);

    const summary = useMemo(() => {
      const sumRows = (rows) => {
        const map = {};
        rows.forEach((r) => {
          const code = String(r?.currency || 'BRL').toUpperCase();
          map[code] = (map[code] || 0) + Number(r?.amount || 0);
        });
        const entries = Object.entries(map);
        if (!entries.length) return [formatCurrency(0, 'BRL')];
        entries.sort(([a], [b]) => (a === 'BRL' ? -1 : b === 'BRL' ? 1 : a.localeCompare(b)));
        return entries.map(([code, val]) => formatCurrency(val, code));
      };
      const confirmed = filteredDonations.filter(isConfirmed);
      const pending = filteredDonations.filter((d) => !isConfirmed(d));
      return {
        confirmedCount: confirmed.length,
        confirmedLabels: sumRows(confirmed),
        pendingCount: pending.length,
        pendingLabels: sumRows(pending),
        totalCount: filteredDonations.length
      };
    }, [filteredDonations]);

    const refreshDonations = async () => {
      if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !sessionToken) return;
      setRefreshing(true);
      setLoadError('');
      try {
        const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
        const res = await fetch(`${cleanUrl}/rest/v1/donations?select=*&order=created_at.desc`, {
          headers: buildHeaders(SUPABASE_ANON_KEY, sessionToken)
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || 'Erro ao carregar ofertas.');
        }
        const rows = await res.json().catch(() => []);
        if (Array.isArray(rows)) setDonationsList(rows);
        notify?.('Relatório de ofertas atualizado.');
      } catch (err) {
        const msg = err?.message || 'Falha ao atualizar ofertas.';
        setLoadError(msg);
        notify?.(msg, 'error');
      } finally {
        setRefreshing(false);
      }
    };

    const toggleConfirmation = async (don, confirm) => {
      if (!don?.id) return;
      setBusyId(don.id);
      setLoadError('');
      const payload = confirm
        ? {
            is_confirmed: true,
            confirmed_at: new Date().toISOString(),
            confirmed_by: isUuid(currentUser?.id) ? currentUser.id : null
          }
        : {
            is_confirmed: false,
            confirmed_at: null,
            confirmed_by: null
          };
      try {
        let updated = { ...don, ...payload };
        if (sessionToken && SUPABASE_URL && SUPABASE_ANON_KEY && isUuid(don.id)) {
          const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
          const res = await fetch(`${cleanUrl}/rest/v1/donations?id=eq.${don.id}`, {
            method: 'PATCH',
            headers: buildHeaders(SUPABASE_ANON_KEY, sessionToken, {
              'Content-Type': 'application/json',
              Prefer: 'return=representation'
            }),
            body: JSON.stringify(payload)
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || 'Não foi possível atualizar a confirmação.');
          }
          const rows = await res.json().catch(() => []);
          if (rows?.[0]) updated = rows[0];
        }
        setDonationsList((prev) => prev.map((item) => (item.id === don.id ? updated : item)));
        notify?.(
          confirm
            ? `Oferta de ${formatCurrency(don.amount, don.currency || 'BRL')} confirmada!`
            : 'Confirmação desfeita.'
        );
      } catch (err) {
        const msg = err?.message || 'Erro ao confirmar oferta.';
        setLoadError(msg);
        notify?.(msg, 'error');
      } finally {
        setBusyId(null);
      }
    };

    const deleteDonation = async (don) => {
      if (!don?.id) return;
      setBusyId(don.id);
      try {
        if (sessionToken && SUPABASE_URL && SUPABASE_ANON_KEY && isUuid(don.id)) {
          const cleanUrl = SUPABASE_URL.replace(/\/$/, '');
          const res = await fetch(`${cleanUrl}/rest/v1/donations?id=eq.${don.id}`, {
            method: 'DELETE',
            headers: buildHeaders(SUPABASE_ANON_KEY, sessionToken)
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || 'Erro ao remover oferta.');
          }
        }
        setDonationsList((prev) => prev.filter((item) => item.id !== don.id));
        notify?.('Registro de oferta removido.');
      } catch (err) {
        notify?.(err?.message || 'Erro ao remover oferta.', 'error');
      } finally {
        setBusyId(null);
      }
    };

    const handlePrintReport = () => {
      if (!filteredDonations.length) {
        notify?.('Não há ofertas no filtro atual para exportar.', 'error');
        return;
      }
      window.print();
    };

    return (
      <div className="bg-white rounded-2xl border border-[#C5C29F]/70 p-6 shadow-sm space-y-6">
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-extrabold text-[#3F3E20]">Relatório de Ofertas</h2>
            <p className="text-xs text-[#3F3E20]/70">
              Somente ofertas <strong>Confirmadas</strong> entram na contabilização oficial.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={refreshDonations}
              disabled={refreshing}
              className="px-3.5 py-2 rounded-xl border border-[#C5C29F] bg-[#F6F5EB] hover:bg-[#C5C29F]/30 text-[#3F3E20] text-xs font-bold flex items-center space-x-1.5 transition disabled:opacity-60"
            >
              <ArrowLeft className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Atualizando...' : 'Atualizar'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrintReport}
              disabled={!filteredDonations.length}
              className="px-4 py-2 rounded-xl bg-[#BE4A01] hover:bg-[#9E3B00] text-white text-xs font-bold flex items-center space-x-1.5 shadow transition disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>Exportar / Imprimir</span>
            </button>
          </div>
        </div>

        {loadError && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center justify-between gap-3">
            <span>{loadError}</span>
            <button type="button" onClick={() => setLoadError('')} aria-label="Fechar aviso">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-1">
            <p className="text-[10px] uppercase font-extrabold tracking-wider text-emerald-800">
              Total Confirmado
            </p>
            <p className="text-2xl font-extrabold text-emerald-900">{summary.confirmedLabels[0]}</p>
            <p className="text-[11px] font-bold text-emerald-700">
              {summary.confirmedCount} {summary.confirmedCount === 1 ? 'oferta confirmada' : 'ofertas confirmadas'}
            </p>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-1">
            <p className="text-[10px] uppercase font-extrabold tracking-wider text-amber-800">
              Pendentes
            </p>
            <p className="text-2xl font-extrabold text-amber-900">{summary.pendingLabels[0]}</p>
            <p className="text-[11px] font-bold text-amber-700">
              {summary.pendingCount} aguardando confirmação
            </p>
          </div>
          <div className="bg-[#3F3E20] text-[#F6F5EB] rounded-2xl p-4 space-y-1">
            <p className="text-[10px] uppercase font-extrabold tracking-wider text-[#C5C29F]">
              Registros no Filtro
            </p>
            <p className="text-2xl font-extrabold">{summary.totalCount}</p>
            <p className="text-[11px] text-[#C5C29F]/90">Apenas confirmadas somam</p>
          </div>
        </div>

        <div className="bg-[#F6F5EB] rounded-2xl border border-[#C5C29F]/60 p-4 grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#3F3E20]/40 absolute left-3 top-2.5" />
            <input
              type="text"
              value={donationSearch}
              onChange={(e) => setDonationSearch(e.target.value)}
              placeholder="Buscar apoiador ou e-mail..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#C5C29F] bg-white"
            />
          </div>
          <select
            value={donationFilterYear}
            onChange={(e) => setDonationFilterYear(e.target.value)}
            className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-[#C5C29F] bg-white"
          >
            <option value="all">Todos os anos</option>
            {availableDonationYears.map((yr) => (
              <option key={yr} value={String(yr)}>Ano: {yr}</option>
            ))}
          </select>
          <select
            value={donationFilterMonth}
            onChange={(e) => setDonationFilterMonth(e.target.value)}
            className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-[#C5C29F] bg-white"
          >
            <option value="all">Todos os meses</option>
            {[
              'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
              'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
            ].map((label, idx) => (
              <option key={label} value={String(idx + 1)}>{label}</option>
            ))}
          </select>
          <select
            value={donationFilterStatus}
            onChange={(e) => setDonationFilterStatus(e.target.value)}
            className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-[#C5C29F] bg-white"
          >
            <option value="all">Status: Todas</option>
            <option value="confirmed">Confirmadas</option>
            <option value="pending">Pendentes</option>
          </select>
          <div className="flex gap-2">
            <select
              value={donationSort}
              onChange={(e) => setDonationSort(e.target.value)}
              className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-[#C5C29F] bg-white"
            >
              <option value="date_desc">Mais recentes</option>
              <option value="date_asc">Mais antigas</option>
              <option value="amount_desc">Maior valor</option>
              <option value="amount_asc">Menor valor</option>
              <option value="name_asc">Apoiador A–Z</option>
              <option value="status_pending">Pendentes primeiro</option>
            </select>
            <button
              type="button"
              onClick={handleResetDonationFilters}
              className="px-2.5 py-2 rounded-xl border border-[#C5C29F] bg-white text-xs font-bold text-[#BE4A01]"
              title="Limpar filtros"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#C5C29F]/60 text-[#3F3E20]/70 uppercase text-[10px]">
                <th className="py-3 px-3">Apoiador</th>
                <th className="py-3 px-3">E-mail</th>
                <th className="py-3 px-3">Data</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Valor</th>
                <th className="py-3 px-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C5C29F]/30">
              {filteredDonations.map((don) => {
                const confirmed = isConfirmed(don);
                const busy = busyId === don.id;
                return (
                  <tr key={don.id} className={confirmed ? 'hover:bg-[#F6F5EB]/60' : 'bg-amber-50/35'}>
                    <td className="py-3 px-3 font-bold text-[#3F3E20]">{don.donor_name || 'Apoiador Anônimo'}</td>
                    <td className="py-3 px-3 text-[#3F3E20]/70">{don.donor_email || '—'}</td>
                    <td className="py-3 px-3 text-[#3F3E20]/75 whitespace-nowrap">{formatDateShort(don.created_at)}</td>
                    <td className="py-3 px-3">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${confirmed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                        {confirmed ? 'Confirmada' : 'Pendente'}
                      </span>
                      {confirmed && don.confirmed_at && (
                        <p className="text-[10px] text-[#3F3E20]/55 mt-0.5">em {formatDateCompact(don.confirmed_at)}</p>
                      )}
                    </td>
                    <td className={`py-3 px-3 text-right font-extrabold whitespace-nowrap ${confirmed ? 'text-[#3F3E20]' : 'text-[#3F3E20]/50 italic'}`}>
                      {formatCurrency(don.amount, don.currency || 'BRL')}
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => toggleConfirmation(don, !confirmed)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 ${
                            confirmed
                              ? 'border border-[#C5C29F] bg-white text-[#3F3E20]'
                              : 'bg-[#777D45] text-white'
                          }`}
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>{confirmed ? 'Desfazer' : 'Confirmar'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            setConfirmDialog({
                              title: 'Excluir registro de oferta?',
                              message: `Remover ${formatCurrency(don.amount, don.currency || 'BRL')} de ${don.donor_name || 'Apoiador Anônimo'}?`,
                              onConfirm: () => deleteDonation(don)
                            })
                          }
                          className="p-1.5 rounded-lg border border-[#C5C29F] hover:bg-red-50 hover:text-red-600 text-[#3F3E20]/70"
                          title="Excluir"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredDonations.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#3F3E20]/60">
                    Nenhuma oferta encontrada para os filtros selecionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {confirmDialog && (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-sm rounded-2xl border border-[#C5C29F] p-6 space-y-4">
              <h3 className="text-base font-extrabold text-[#3F3E20]">{confirmDialog.title}</h3>
              <p className="text-xs text-[#3F3E20]/80">{confirmDialog.message}</p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDialog(null)}
                  className="px-4 py-2 rounded-xl border border-[#C5C29F] text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const fn = confirmDialog.onConfirm;
                    setConfirmDialog(null);
                    fn?.();
                  }}
                  className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold"
                >
                  Excluir
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };
// ... existing code ...
          {/* ABA: OFERTAS */}
          {adminTab === 'donations' && <AdminDonationsTab />}
            <AdminDonationsTab
              donations={donationsList}
              onDonationsChange={setDonationsList}
              supabaseUrl={SUPABASE_URL}
              supabaseAnonKey={SUPABASE_ANON_KEY}
              sessionToken={sessionToken}
              currentUser={currentUser}
              lang={lang}
              notify={notify}
            />
          )}
// ... existing code ...
