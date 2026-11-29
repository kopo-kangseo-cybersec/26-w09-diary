import { useEffect, useMemo, useRef, useState } from 'react'
import { createDiary, deleteDiary, fetchDiaries } from './api/diaries'
import { isSupabaseConfigured } from './lib/supabase'

const emotions = [
  { id: 'joy', label: '기쁨', emoji: '😊' },
  { id: 'calm', label: '평온', emoji: '😌' },
  { id: 'sad', label: '슬픔', emoji: '😢' },
  { id: 'angry', label: '화남', emoji: '😠' },
  { id: 'anxious', label: '불안', emoji: '😰' },
]

function App() {
  const [entries, setEntries] = useState([])
  const [emotion, setEmotion] = useState('calm')
  const [content, setContent] = useState('')
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')
  const savingRef = useRef(false)

  async function loadEntries() {
    try {
      setEntries(await fetchDiaries())
    } catch (requestError) {
      setError(requestError.message || '일기를 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    fetchDiaries()
      .then((data) => {
        if (active) setEntries(data)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || '일기를 불러오지 못했습니다.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const visibleEntries = useMemo(
    () =>
      filter === 'all'
        ? entries
        : entries.filter((entry) => entry.emotion === filter),
    [entries, filter],
  )

  async function handleSubmit(event) {
    event.preventDefault()
    const trimmedContent = content.trim()
    if (!trimmedContent || savingRef.current) return

    savingRef.current = true
    setSaving(true)
    setError('')
    try {
      await createDiary({ content: trimmedContent, emotion })
      setContent('')
      await loadEntries()
    } catch (requestError) {
      setError(requestError.message || '일기를 저장하지 못했습니다.')
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (deletingId !== null) return
    setDeletingId(id)
    setError('')
    try {
      await deleteDiary(id)
      setEntries((current) => current.filter((entry) => entry.id !== id))
    } catch (requestError) {
      setError(requestError.message || '일기를 삭제하지 못했습니다.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <header className="mb-9 text-center">
        <p className="mb-3 text-sm font-semibold tracking-[0.2em] text-emerald-700 uppercase">
          Daily reflection
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
          오늘의 마음을 기록해요
        </h1>
        <p className="mt-3 text-stone-600">나의 감정은 어떤 날씨였나요?</p>
      </header>

      {!isSupabaseConfigured && (
        <div role="status" className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          Supabase 연결 설정이 필요합니다. 저장소의 `.env.example`을 `.env.local`로 복사한 뒤 프로젝트 URL과 Publishable Key를 입력하고 개발 서버를 다시 시작하세요. 관리자 키나 DB 비밀번호는 입력하지 마세요.
        </div>
      )}

      {error && (
        <div role="alert" className="mb-6 flex items-start justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <span>{error}</span>
          <button type="button" className="font-semibold underline" onClick={loadEntries}>
            다시 시도
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
        <fieldset>
          <legend className="mb-3 text-sm font-semibold text-stone-700">지금 느끼는 감정</legend>
          <div className="grid grid-cols-5 gap-2">
            {emotions.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={emotion === item.id}
                onClick={() => setEmotion(item.id)}
                className={`rounded-2xl border px-1 py-3 text-center transition ${
                  emotion === item.id
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                    : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                }`}
              >
                <span className="block text-2xl" aria-hidden="true">{item.emoji}</span>
                <span className="mt-1 block text-xs">{item.label}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <label htmlFor="diary-content" className="mb-2 mt-6 block text-sm font-semibold text-stone-700">
          오늘의 기록
        </label>
        <textarea
          id="diary-content"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          maxLength={5000}
          rows={5}
          placeholder="오늘 하루는 어땠나요?"
          className="w-full resize-y rounded-2xl border border-stone-300 bg-stone-50 p-4 text-base outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
        />
        <div className="mt-4 flex items-center justify-between gap-4">
          <span className="text-xs text-stone-500">{content.length}/5000</span>
          <button
            type="submit"
            disabled={!content.trim() || saving || !isSupabaseConfigured}
            className="rounded-full bg-emerald-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? '저장 중...' : '일기 저장'}
          </button>
        </div>
      </form>

      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-stone-900">나의 일기</h2>
          <label className="flex items-center gap-2 text-sm text-stone-600">
            감정 필터
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-full border border-stone-300 bg-white px-3 py-2"
            >
              <option value="all">전체 보기</option>
              {emotions.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
        </div>
        {loading ? (
          <p role="status" className="rounded-2xl bg-white p-8 text-center text-stone-600">일기를 불러오는 중...</p>
        ) : error && entries.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-rose-200 bg-white p-8 text-center text-rose-700">
            일기 데이터를 불러올 수 없습니다. 연결 설정을 확인한 뒤 다시 시도해 주세요.
          </p>
        ) : visibleEntries.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-stone-600">
            {entries.length ? '선택한 감정의 일기가 아직 없어요.' : '첫 번째 마음 기록을 남겨보세요.'}
          </p>
        ) : (
          <ul className="space-y-3">
            {visibleEntries.map((entry) => {
              const entryEmotion = emotions.find((item) => item.id === entry.emotion)
              return (
                <li key={entry.id} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="mb-2 text-sm text-stone-500">
                        <span className="mr-2" aria-hidden="true">{entryEmotion?.emoji || '📝'}</span>
                        {entryEmotion?.label || '기록'} · {new Date(entry.created_at).toLocaleString('ko-KR')}
                      </p>
                      <p className="whitespace-pre-wrap break-words leading-7 text-stone-800">{entry.content}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(entry.id)}
                      disabled={deletingId !== null}
                      aria-label="일기 삭제"
                      className="shrink-0 rounded-full px-3 py-2 text-sm text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                    >
                      {deletingId === entry.id ? '삭제 중...' : '삭제'}
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </main>
  )
}

export default App
