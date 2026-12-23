"use client"

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, BadgeCheck, BriefcaseBusiness, MapPin, MessageCircle, Repeat2, UserRound } from 'lucide-react'

type PublicStory = {
  id: string
  title: string
  summary: string
  body: string
  category: string
  createdAt: string
  author?: string
  authorUsername?: string
  hasImage?: boolean
  likeCount?: number | null
  repostCount?: number | null
  commentCount?: number | null
  viewCount?: number | null
}

type PublicProfile = {
  fullName: string
  username: string
  role: string
  isVerified: boolean
  photo: string | null
  occupation: string | null
  area: string | null
  bio: string | null
  professionalDetailsVisible: boolean
  activityCountsVisible: boolean
}

type PublicMemberResponse = {
  profile: PublicProfile
  posts: PublicStory[]
  reposts: PublicStory[]
  visibility: {
    posts: boolean
    reposts: boolean
    professionalDetails: boolean
    activityCounts: boolean
  }
}

type Tab = 'posts' | 'reposts' | 'about'

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

function StoryList({ stories, reposted = false, showCounts }: {
  stories: PublicStory[]
  reposted?: boolean
  showCounts: boolean
}) {
  if (!stories.length) {
    return <div className="public-profile-empty">Nothing has been shared here yet.</div>
  }

  return <div className="public-profile-stories">
    {stories.map((story) => (
      <article className="public-profile-story" key={`${reposted ? 'repost-' : ''}${story.id}`}>
        {reposted && <div className="public-profile-repost-label"><Repeat2 size={14}/> Reposted</div>}
        <div className="public-profile-story-meta">
          <span>{story.category}</span>
          <span>{formatDate(story.createdAt)}</span>
        </div>
        <h3>{story.title}</h3>
        <p>{story.summary || story.body}</p>
        {reposted && story.author && <small className="public-profile-original-author">
          Originally shared by {story.authorUsername
            ? <Link href={`/u/${encodeURIComponent(story.authorUsername)}`}>{story.author}</Link>
            : story.author}
        </small>}
        {showCounts && <div className="public-profile-story-counts">
          <span><MessageCircle size={14}/> {story.commentCount ?? 0}</span>
          <span><Repeat2 size={14}/> {story.repostCount ?? 0}</span>
        </div>}
      </article>
    ))}
  </div>
}

export function PublicProfilePage() {
  const params = useParams<{ username: string }>()
  const username = typeof params.username === 'string' ? params.username : ''
  const [data, setData] = useState<PublicMemberResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<Tab>('posts')

  useEffect(() => {
    if (!username) return
    const controller = new AbortController()

    async function loadProfile() {
      setLoading(true)
      setError('')
      setData(null)
      try {
        const response = await fetch(`/api/members/${encodeURIComponent(username)}`, {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store',
          signal: controller.signal,
        })
        const result = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(response.status === 404
            ? 'This profile is unavailable or private.'
            : result?.error || 'Unable to load this profile.')
        }

        if (!result?.profile || !result?.visibility) {
          throw new Error('The profile response was incomplete.')
        }

        setData(result as PublicMemberResponse)
        setTab(result.visibility.posts ? 'posts' : result.visibility.reposts ? 'reposts' : 'about')
      } catch (reason) {
        if (reason instanceof Error && reason.name === 'AbortError') return
        setError(reason instanceof Error ? reason.message : 'Unable to load this profile.')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    void loadProfile()
    return () => controller.abort()
  }, [username])

  if (loading) {
    return <main className="public-profile-page">
      <div className="public-profile-state" role="status">Loading profile…</div>
    </main>
  }

  if (error || !data) {
    return <main className="public-profile-page">
      <Link href="/community" className="public-profile-back"><ArrowLeft size={16}/> Back to community</Link>
      <div className="public-profile-state" role="alert">
        <UserRound size={28}/>
        <h1>Profile unavailable</h1>
        <p>{error || 'This profile could not be found.'}</p>
      </div>
    </main>
  }

  const { profile, posts, reposts, visibility } = data
  const tabs: { id: Tab; label: string }[] = [
    ...(visibility.posts ? [{ id: 'posts' as const, label: 'Posts' }] : []),
    ...(visibility.reposts ? [{ id: 'reposts' as const, label: 'Reposts' }] : []),
    { id: 'about', label: 'About' },
  ]

  return <main className="public-profile-page">
    <Link href="/community" className="public-profile-back"><ArrowLeft size={16}/> Back to community</Link>

    <section className="public-profile-header">
      <div className="public-profile-avatar">
        {profile.photo
          ? <img src={profile.photo} alt={`${profile.fullName}'s profile`} />
          : <span>{profile.fullName.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()}</span>}
      </div>
      <div className="public-profile-identity">
        <h1>{profile.fullName} {profile.isVerified && <BadgeCheck size={19} aria-label="Verified member" className="public-profile-verified"/>}</h1>
        <p className="public-profile-username">@{profile.username}</p>
        {visibility.professionalDetails && profile.occupation && <p className="public-profile-occupation"><BriefcaseBusiness size={15}/>{profile.occupation}</p>}
        {visibility.professionalDetails && profile.area && <p className="public-profile-location"><MapPin size={15}/>{profile.area}</p>}
      </div>
    </section>

    {visibility.professionalDetails && profile.bio && <p className="public-profile-bio">{profile.bio}</p>}

    <nav className="public-profile-tabs" aria-label="Profile sections">
      {tabs.map(item => <button
        key={item.id}
        type="button"
        className={tab === item.id ? 'active' : ''}
        onClick={() => setTab(item.id)}
        aria-current={tab === item.id ? 'page' : undefined}
      >{item.label}</button>)}
    </nav>

    <section className="public-profile-content">
      {tab === 'posts' && visibility.posts && <StoryList stories={posts} showCounts={visibility.activityCounts}/>}
      {tab === 'reposts' && visibility.reposts && <StoryList stories={reposts} reposted showCounts={visibility.activityCounts}/>}
      {tab === 'about' && <div className="public-profile-about">
        <h2>About {profile.fullName.split(' ')[0]}</h2>
        {visibility.professionalDetails && (profile.bio || profile.occupation || profile.area) ? <>
          {profile.bio && <p>{profile.bio}</p>}
          {profile.occupation && <div><BriefcaseBusiness size={16}/><span>{profile.occupation}</span></div>}
          {profile.area && <div><MapPin size={16}/><span>{profile.area}</span></div>}
        </> : <p>This member has not made professional details public.</p>}
        <small>JengoPro member</small>
      </div>}
    </section>
  </main>
}
