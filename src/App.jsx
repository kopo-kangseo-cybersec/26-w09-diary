import { useEffect, useMemo, useState } from 'react'
import { addDiary, deleteDiary, fetchDiaries } from './api/diaries'

const EMOTIONS = [
  { id: 'joy', emoji: '😊', label: '기쁨' },
  { id: 'calm', emoji: '😌', label: '평온' },
  { id: 'sad', emoji: '😢', label: '슬픔' },
  { id: 'angry', emoji: '😠', label: '화남' },
  { id: 'anxious', emoji: '😰', label: '불안' },
]

const EMOTION_MAP = Object.fromEntries(
  EMOTIONS.map((emotion) => [emotion.id, emotion]),
)

function App() {
  const [diaries, setDiaries] = useState([])
  const [emotion, setEmotion] = useState('joy')
  const [content, setContent] = useState('')
  const [filter, setFilter] = useState('all')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')

  const loadDiaries = async () => {
    setIsLoading(true)
    setError('')

    try {
      setDiaries(await fetchDiaries())
    } catch (requestError) {
      setError(
        requestError?.message ||
          '일기를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    let ignore = false

    fetchDiaries()
      .then((data) => {
        if (!ignore) {
          setDiaries(data)
        }
      })
      .catch((requestError) => {
        if (!ignore) {
          setError(
            requestError?.message ||
              '일기를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.',
          )
        }
      })
      .finally(() => {
        if (!ignore) {
          setIsLoading(false)
        }
      })

    return () => {
      ignore = true
    }
  }, [])

  const filteredDiaries = useMemo(
    () =>
      filter === 'all'
        ? diaries
        : diaries.filter((diary) => diary.emotion === filter),
    [diaries, filter],
  )

  const handleSubmit = async (event) => {
    event.preventDefault()
    const trimmedContent = content.trim()

    if (!trimmedContent || isSaving) {
      return
    }

    setIsSaving(true)
    setError('')

    try {
      await addDiary({ content: trimmedContent, emotion })
      setContent('')
      await loadDiaries()
    } catch (requestError) {
      setError(
        requestError?.message ||
          '일기를 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id) => {
    setDeletingId(id)
    setError('')

    try {
      await deleteDiary(id)
      await loadDiaries()
    } catch (requestError) {
      setError(
        requestError?.message ||
          '일기를 삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.',
      )
    } finally {
      setDeletingId(null)
    }
  }

  const formatDate = (createdAt) =>
    new Intl.DateTimeFormat('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(createdAt))

  return (
    <main className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-sky-50 px-4 py-8 text-slate-800 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8 text-center">
          <p className="mb-2 text-sm font-semibold tracking-widest text-rose-500">
            MY EMOTION DIARY
          </p>
          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            오늘의 감정 일기
          </h1>
          <p className="mt-3 text-sm text-slate-500 sm:text-base">
            지금 느끼는 마음을 차분히 기록해 보세요.
          </p>
        </header>

        <section className="rounded-3xl border border-white/80 bg-white/90 p-5 shadow-xl shadow-rose-100/60 backdrop-blur sm:p-8">
          <form onSubmit={handleSubmit}>
            <fieldset>
              <legend className="mb-3 text-sm font-semibold text-slate-700">
                지금 어떤 기분인가요?
              </legend>
              <div className="grid grid-cols-5 gap-2 sm:gap-3">
                {EMOTIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={emotion === item.id}
                    onClick={() => setEmotion(item.id)}
                    className={`flex min-w-0 flex-col items-center rounded-2xl border px-2 py-3 text-sm transition sm:px-4 sm:py-4 ${
                      emotion === item.id
                        ? 'border-rose-400 bg-rose-50 text-rose-700 shadow-sm'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-rose-200 hover:bg-rose-50/50'
                    }`}
                  >
                    <span className="text-2xl sm:text-3xl">{item.emoji}</span>
                    <span className="mt-1 text-xs sm:text-sm">{item.label}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <label
              htmlFor="diary-content"
              className="mt-6 block text-sm font-semibold text-slate-700"
            >
              오늘의 이야기
            </label>
            <textarea
              id="diary-content"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="오늘 있었던 일을 자유롭게 써 주세요..."
              rows="5"
              className="mt-3 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-rose-400 focus:bg-white focus:ring-4 focus:ring-rose-100"
            />

            <button
              type="submit"
              disabled={isSaving || !content.trim()}
              className="mt-4 w-full rounded-2xl bg-rose-500 px-5 py-3 font-semibold text-white shadow-lg shadow-rose-200 transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
            >
              {isSaving ? '저장 중...' : '일기 저장하기'}
            </button>
          </form>
        </section>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <section className="mt-10">
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">나의 기록</h2>
              <p className="mt-1 text-sm text-slate-500">
                최신순으로 보여드려요
              </p>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {[{ id: 'all', emoji: '전체', label: '전체 보기' }, ...EMOTIONS].map(
                (item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={filter === item.id}
                    onClick={() => setFilter(item.id)}
                    className={`whitespace-nowrap rounded-full border px-3 py-2 text-xs font-medium transition sm:text-sm ${
                      filter === item.id
                        ? 'border-slate-800 bg-slate-800 text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400'
                    }`}
                  >
                    {item.emoji !== '전체' && `${item.emoji} `}
                    {item.label}
                  </button>
                ),
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-slate-500">
              일기를 불러오는 중입니다...
            </div>
          ) : filteredDiaries.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 p-10 text-center">
              <p className="text-4xl">📝</p>
              <p className="mt-3 font-semibold text-slate-700">
                {filter === 'all'
                  ? '아직 작성된 일기가 없어요.'
                  : '해당 감정의 일기가 없어요.'}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                위에서 오늘의 마음을 먼저 기록해 보세요.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredDiaries.map((diary) => {
                const item = EMOTION_MAP[diary.emotion] || {
                  emoji: '📝',
                  label: '기록',
                }

                return (
                  <article
                    key={diary.id}
                    className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-2xl">
                          {item.emoji}
                        </span>
                        <div>
                          <p className="font-semibold text-slate-800">
                            {item.label}
                          </p>
                          <time className="text-xs text-slate-400">
                            {formatDate(diary.created_at)}
                          </time>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDelete(diary.id)}
                        disabled={deletingId === diary.id}
                        className="rounded-xl px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed"
                      >
                        {deletingId === diary.id ? '삭제 중...' : '삭제'}
                      </button>
                    </div>
                    <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700 sm:text-base">
                      {diary.content}
                    </p>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default App
