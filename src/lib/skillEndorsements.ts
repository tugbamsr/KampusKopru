const [endorseTargetId, setEndorseTargetId] = useState<string>(demoIds.Öğrenci)

  const mutateSkillEndorse = (
    targetUserId: string,
    targetUserName: string,
    input: { skill: EndorsableSkill; workContext: string; note?: string },
    mode: 'toggle' | 'upsert' = 'toggle',
  ) => {
    if (role !== 'Mezun' && role !== 'Üniversite Yöneticisi') {
      announce('Yetkinlik onayı yalnızca mezun veya yönetici rolüyle verilebilir.', true)
      return
    }
    if (sessionId === targetUserId) {
      announce('Kendi yetkinliğini onaylayamazsın.', true)
      return
    }
    setSkillEndorsements((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.targetUserId === targetUserId &&
          item.endorserId === sessionId &&
          item.skill === input.skill,
      )
      if (idx !== -1 && mode === 'toggle') {
        announce(`${targetUserName} için ${input.skill} onayı kaldırıldı.`)
        return prev.filter((_, i) => i !== idx)
      }
      const next: SkillEndorsement = {
        id: idx !== -1 ? prev[idx].id : `end-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        targetUserId,
        targetUserName,
        skill: input.skill,
        endorserId: sessionId,
        endorserName: profile.name,
        endorserRole: role,
        endorserCompany: profile.company,
        workContext: input.workContext,
        note: input.note,
        createdAt: new Date().toLocaleDateString('tr-TR'),
      }
      announce(
        idx !== -1
          ? `${targetUserName} için ${input.skill} onay notu güncellendi.`
          : `${targetUserName} için ${input.skill} yetkinliği onaylandı.`,
      )
      if (idx !== -1) return prev.map((item, i) => (i === idx ? next : item))
      return [next, ...prev]
    })
  }

  const handleToggleSkillEndorse = (
    targetUserId: string,
    targetUserName: string,
    input: { skill: EndorsableSkill; workContext: string; note?: string },
  ) => mutateSkillEndorse(targetUserId, targetUserName, input, 'toggle')

  const handleUpsertSkillEndorse = (
    targetUserId: string,
    targetUserName: string,
    input: { skill: EndorsableSkill; workContext: string; note?: string },
  ) => mutateSkillEndorse(targetUserId, targetUserName, input, 'upsert')