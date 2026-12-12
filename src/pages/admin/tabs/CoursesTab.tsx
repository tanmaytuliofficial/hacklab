import React, { useState, useEffect } from 'react';
import { DataService } from '../../../services/dataService';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { Course, Lecture } from '../../../types';
import {
  PlayCircle,
  Plus,
  Trash2,
  CheckCircle2,
  BookOpen,
  ArrowLeft,
  Coins,
  Clock,
} from 'lucide-react';

function extractYouTubeId(url: string): string | null {
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
    /^([A-Za-z0-9_-]{11})$/,
  ];
  for (const re of patterns) {
    const match = trimmed.match(re);
    if (match?.[1]) return match[1];
  }
  return null;
}

export const CoursesTab: React.FC = () => {
  const { currentUser, canManageContent, refreshUserData } = useAuth();
  const { success, error, info } = useToast();

  const [courses, setCourses] = useState<Course[]>(() => DataService.getCourses());
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [activeLectureId, setActiveLectureId] = useState<string | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>(() =>
    currentUser ? DataService.getCompletedLectures(currentUser.id) : []
  );

  // Create Course Modal
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [courseTitle, setCourseTitle] = useState('');
  const [courseCategory, setCourseCategory] = useState('AI & Systems');
  const [courseDescription, setCourseDescription] = useState('');

  // Add Lecture Modal
  const [showLectureModal, setShowLectureModal] = useState(false);
  const [lectureTitle, setLectureTitle] = useState('');
  const [lectureUrl, setLectureUrl] = useState('');
  const [lectureDuration, setLectureDuration] = useState('');

  const refresh = () => {
    const latest = DataService.getCourses();
    setCourses(latest);
    if (currentUser) {
      setCompletedIds(DataService.getCompletedLectures(currentUser.id));
    }
  };

  useEffect(() => {
    if (canManageContent && courses.length > 0) {
      DataService._persistCoursesToSupabase(courses);
    }
    DataService.syncFromSupabase();
    const onDataChange = () => refresh();
    window.addEventListener('hacklab:data-changed', onDataChange);
    return () => window.removeEventListener('hacklab:data-changed', onDataChange);
  }, [currentUser?.id]);

  const selectedCourse = courses.find((c) => c.id === selectedCourseId) || null;
  const activeLecture: Lecture | null =
    selectedCourse?.lectures.find((l) => l.id === activeLectureId) ||
    selectedCourse?.lectures[0] ||
    null;

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim()) return;
    const created = DataService.createCourse({
      title: courseTitle.trim(),
      category: courseCategory.trim() || 'General',
      description: courseDescription.trim(),
    });
    success('Course Created', `${created.title} is now live.`);
    setCourseTitle('');
    setCourseDescription('');
    setShowCourseModal(false);
    refresh();
  };

  const handleAddLecture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse || !lectureTitle.trim() || !lectureUrl.trim()) return;
    const ytId = extractYouTubeId(lectureUrl);
    if (!ytId) {
      error('Invalid YouTube URL', 'Please paste a valid YouTube video link or 11-character video ID.');
      return;
    }

    const updated = DataService.addLecture(selectedCourse.id, {
      title: lectureTitle.trim(),
      youtubeUrl: lectureUrl.trim(),
      youtubeId: ytId,
      duration: lectureDuration.trim() || undefined,
    });
    if (updated) {
      success('Lecture Added', `${lectureTitle.trim()} added to ${selectedCourse.title}.`);
      setActiveLectureId(updated.lectures[updated.lectures.length - 1]?.id || null);
    }
    setLectureTitle('');
    setLectureUrl('');
    setLectureDuration('');
    setShowLectureModal(false);
    refresh();
  };

  const handleCompleteLecture = async (lecture: Lecture) => {
    if (!currentUser) return;
    const awarded = DataService.completeLecture(currentUser.id, lecture.id, lecture.title);
    if (awarded) {
      const updatedUser = DataService.getUser(currentUser.id);
      const newPoints = updatedUser?.points ?? (currentUser.points || 100) + 10;
      try {
        await fetch('/api/admin/update-member', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: currentUser.id,
            email: currentUser.email,
            points: newPoints,
          }),
        });
        await fetch('/api/telemetry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'event',
            userId: currentUser.id,
            email: currentUser.email,
            memberId: currentUser.memberId,
            fullName: currentUser.fullName,
            role: currentUser.role,
            module: 'COURSES',
            eventAction: 'LECTURE_COMPLETED',
            lectureTitle: lecture.title,
            details: `${currentUser.fullName} completed "${lecture.title}" (+10 Hack Points)`,
          }),
        });
      } catch {
        // Non-fatal if offline
      }
      success('+10 Hack Points!', `Completed "${lecture.title}".`);
      await refreshUserData();
    } else {
      info('Already Completed', 'You already earned points for this lecture.');
    }
    refresh();
  };

  // COURSE PLAYER VIEW
  if (selectedCourse) {
    const isCompleted = activeLecture ? completedIds.includes(activeLecture.id) : false;

    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <button
              onClick={() => {
                setSelectedCourseId(null);
                setActiveLectureId(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-400 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Courses</span>
            </button>
            <h2 className="text-2xl font-extrabold text-white">{selectedCourse.title}</h2>
            {selectedCourse.description && (
              <p className="text-xs text-[#9CA3AF]">{selectedCourse.description}</p>
            )}
          </div>

          {canManageContent && (
            <button
              onClick={() => setShowLectureModal(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-xs font-bold flex items-center gap-2 hover:brightness-110 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Lecture</span>
            </button>
          )}
        </div>

        {selectedCourse.lectures.length === 0 ? (
          <div className="p-12 rounded-3xl border border-white/10 bg-[#0B0B0E] text-center space-y-3">
            <PlayCircle className="w-10 h-10 text-zinc-500 mx-auto" />
            <h3 className="text-base font-bold text-white">No lectures in this course yet</h3>
            <p className="text-xs text-zinc-400">
              {canManageContent
                ? 'Click "Add Lecture" above to embed your first YouTube lecture.'
                : 'Check back soon for new video lectures.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Video Player (8 cols) */}
            <div className="lg:col-span-8 space-y-4">
              {activeLecture && (
                <>
                  <div className="aspect-video w-full rounded-2xl overflow-hidden border border-white/10 bg-black shadow-2xl">
                    <iframe
                      className="w-full h-full"
                      src={`https://www.youtube.com/embed/${activeLecture.youtubeId}?rel=0`}
                      title={activeLecture.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>

                  <div className="p-5 rounded-2xl border border-white/10 bg-[#0B0B0E] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-white">{activeLecture.title}</h3>
                      {activeLecture.duration && (
                        <p className="text-xs text-zinc-400 flex items-center gap-1.5 mt-1 font-mono">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{activeLecture.duration}</span>
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => handleCompleteLecture(activeLecture)}
                      disabled={isCompleted}
                      className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shrink-0 ${
                        isCompleted
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 cursor-default'
                          : 'bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white hover:brightness-110 cursor-pointer shadow-lg shadow-[#0066FF]/25'
                      }`}
                    >
                      {isCompleted ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Completed (+10 PTS Earned)</span>
                        </>
                      ) : (
                        <>
                          <Coins className="w-4 h-4" />
                          <span>Mark Completed (+10 PTS)</span>
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Playlist (4 cols) */}
            <div className="lg:col-span-4 p-4 rounded-2xl border border-white/10 bg-[#0B0B0E] space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <span className="text-xs font-mono font-bold uppercase text-white/70">
                  Lectures ({selectedCourse.lectures.length})
                </span>
                <span className="text-[11px] font-mono text-[#38BDF8]">+10 PTS / lec</span>
              </div>

              <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                {selectedCourse.lectures.map((lec, idx) => {
                  const isActive = activeLecture?.id === lec.id;
                  const done = completedIds.includes(lec.id);
                  return (
                    <div
                      key={lec.id}
                      onClick={() => setActiveLectureId(lec.id)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        isActive
                          ? 'bg-[#0066FF]/15 border-[#0066FF]/40 text-white'
                          : 'bg-white/[0.02] border-white/[0.06] text-zinc-300 hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className="min-w-0 flex items-center gap-2.5">
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <PlayCircle className="w-4 h-4 text-[#38BDF8] shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">
                            {idx + 1}. {lec.title}
                          </p>
                          {lec.duration && (
                            <p className="text-[10px] font-mono text-zinc-500">{lec.duration}</p>
                          )}
                        </div>
                      </div>

                      {canManageContent && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            DataService.deleteLecture(selectedCourse.id, lec.id);
                            refresh();
                          }}
                          className="p-1 text-zinc-500 hover:text-red-400 cursor-pointer shrink-0"
                          title="Delete lecture"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Add Lecture Modal */}
        {showLectureModal && (
          <div
            onClick={() => setShowLectureModal(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <form
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleAddLecture}
              className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0B0B0E] p-6 space-y-4 shadow-2xl"
            >
              <h3 className="text-base font-bold text-white">Add YouTube Lecture</h3>
              <div>
                <label className="text-xs text-white/80 block mb-1">Lecture Title *</label>
                <input
                  type="text"
                  required
                  value={lectureTitle}
                  onChange={(e) => setLectureTitle(e.target.value)}
                  placeholder="e.g. Intro to Distributed Systems"
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-white/80 block mb-1">YouTube Video URL *</label>
                <input
                  type="text"
                  required
                  value={lectureUrl}
                  onChange={(e) => setLectureUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-white/80 block mb-1">Duration (optional)</label>
                <input
                  type="text"
                  value={lectureDuration}
                  onChange={(e) => setLectureDuration(e.target.value)}
                  placeholder="e.g. 18:45"
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowLectureModal(false)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-xs text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-xs font-bold cursor-pointer"
                >
                  Add Lecture
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // COURSES LIST VIEW
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Courses &amp; Lectures</h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Watch YouTube lectures and earn <strong className="text-[#38BDF8]">+10 Hack Points</strong> for every lecture completed.
          </p>
        </div>

        {canManageContent && (
          <button
            onClick={() => setShowCourseModal(true)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-xs font-bold flex items-center gap-2 hover:brightness-110 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>New Course</span>
          </button>
        )}
      </div>

      {courses.length === 0 ? (
        <div className="p-12 rounded-3xl border border-white/10 bg-[#0B0B0E] text-center space-y-3">
          <BookOpen className="w-10 h-10 text-zinc-500 mx-auto" />
          <h3 className="text-base font-bold text-white">No courses published yet</h3>
          <p className="text-xs text-zinc-400">
            {canManageContent
              ? 'Create your first course and add YouTube lectures for members.'
              : 'Courses added by HackLab leads will appear here.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.map((course) => {
            const doneCount = course.lectures.filter((l) => completedIds.includes(l.id)).length;
            return (
              <div
                key={course.id}
                onClick={() => {
                  setSelectedCourseId(course.id);
                  setActiveLectureId(course.lectures[0]?.id || null);
                }}
                className="group p-6 rounded-2xl border border-white/10 bg-[#0B0B0E] hover:border-[#0066FF]/45 hover:bg-[#0D1018] transition-all cursor-pointer flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#0066FF]/15 text-[#38BDF8] border border-[#0066FF]/30">
                      {course.category}
                    </span>
                    {canManageContent && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          DataService.deleteCourse(course.id);
                          refresh();
                        }}
                        className="p-1 text-zinc-500 hover:text-red-400 cursor-pointer"
                        title="Delete course"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-white group-hover:text-[#38BDF8] transition-colors">
                    {course.title}
                  </h3>
                  {course.description && (
                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs font-mono text-zinc-400">
                  <span>{course.lectures.length} Lectures</span>
                  <span className="text-[#38BDF8]">
                    {doneCount}/{course.lectures.length} Done
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Course Modal */}
      {showCourseModal && (
        <div
          onClick={() => setShowCourseModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreateCourse}
            className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0B0B0E] p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-base font-bold text-white">Create New Course</h3>
            <div>
              <label className="text-xs text-white/80 block mb-1">Course Title *</label>
              <input
                type="text"
                required
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                placeholder="e.g. Full-Stack Engineering Bootcamp"
                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-white/80 block mb-1">Category</label>
              <input
                type="text"
                value={courseCategory}
                onChange={(e) => setCourseCategory(e.target.value)}
                placeholder="e.g. AI & Systems"
                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-white/80 block mb-1">Description</label>
              <textarea
                rows={3}
                value={courseDescription}
                onChange={(e) => setCourseDescription(e.target.value)}
                placeholder="What will members learn in this course?"
                className="w-full p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
              />
            </div>
            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCourseModal(false)}
                className="px-4 py-2 rounded-xl border border-white/10 text-xs text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-xs font-bold cursor-pointer"
              >
                Create Course
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
