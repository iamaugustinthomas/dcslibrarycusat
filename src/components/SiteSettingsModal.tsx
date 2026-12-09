import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type { BodyFontKey, HeadingFontKey, SiteSettingsData } from '../types/library';
import {
  BODY_FONT_OPTIONS,
  CURATED_FONT_PAIRINGS,
  getBodyFontStack,
  getHeadingFontStack,
  HEADING_FONT_OPTIONS,
} from '../utils/fonts';
import { ImagePickerControl } from './ImagePickerControl';

export type SettingsTab =
  | 'general'
  | 'welcomeImages'
  | 'fonts'
  | 'banner'
  | 'libraryInfo'
  | 'security';

interface SiteSettingsModalProps {
  open: boolean;
  initialTab: SettingsTab;
  settings: SiteSettingsData;
  envOverrideActive: boolean;
  onClose: () => void;
  onSaveSettings: (next: SiteSettingsData) => Promise<void>;
  onChangePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  onUploadImage: (file: File) => Promise<string>;
}

export function SiteSettingsModal({
  open,
  initialTab,
  settings,
  envOverrideActive,
  onClose,
  onSaveSettings,
  onChangePassword,
  onUploadImage,
}: SiteSettingsModalProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab);
  const [draft, setDraft] = useState<SiteSettingsData>(() => structuredClone(settings));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Security tab state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      setDraft(structuredClone(settings));
      setError('');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPasswordError('');
      setPasswordSuccess('');
    }
  }, [open, initialTab, settings]);

  if (!open) return null;

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSaveSettings(draft);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdatePassword(e: FormEvent) {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }
    setPasswordBusy(true);
    try {
      await onChangePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPasswordSuccess('Admin password updated successfully.');
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setPasswordBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#0F172A]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="site-settings-title"
    >
      <div className="my-6 flex max-h-[90vh] w-full max-w-3xl flex-col rounded-xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="site-settings-title"
              className="font-serif text-xl font-semibold text-[#0F172A]"
            >
              Site Settings &amp; Library Configuration
            </h2>
            <p className="text-xs text-slate-500">
              Update headings, CUSAT OPAC URLs, announcement banner, library rules, and password.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-slate-200 bg-[#F8FAFC] px-6 py-2.5">
          <div className="flex flex-wrap gap-1">
            {(
              [
                { id: 'general', label: 'Hero & OPAC' },
                { id: 'welcomeImages', label: 'Welcome & Images' },
                { id: 'fonts', label: 'Fonts' },
                { id: 'banner', label: 'Top Banner' },
                { id: 'libraryInfo', label: 'Library Info & Rules' },
                { id: 'security', label: 'Librarian Security' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap sm:text-sm ${
                  activeTab === tab.id
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        {activeTab === 'security' ? (
          <div className="flex-1 overflow-y-auto px-6 py-5">
            <div>
              <h3 className="font-serif text-lg font-semibold text-[#0F172A]">
                Change Librarian Password
              </h3>
              {envOverrideActive ? (
                <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  Admin credentials are currently controlled by the{' '}
                  <span className="font-mono font-semibold">ADMIN_PASSWORD</span> environment
                  variable. Update it in your environment configuration to change the password.
                </p>
              ) : (
                <form onSubmit={handleUpdatePassword} className="mt-4 max-w-md space-y-4">
                  <div>
                    <label
                      htmlFor="sec-current"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Current Password
                    </label>
                    <input
                      id="sec-current"
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="sec-new" className="block text-sm font-medium text-slate-700">
                      New Password
                    </label>
                    <input
                      id="sec-new"
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="sec-confirm"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Confirm New Password
                    </label>
                    <input
                      id="sec-confirm"
                      type="password"
                      required
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>

                  {passwordError && (
                    <p
                      role="alert"
                      className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                    >
                      {passwordError}
                    </p>
                  )}
                  {passwordSuccess && (
                    <p
                      role="status"
                      className="rounded-lg bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800"
                    >
                      {passwordSuccess}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={passwordBusy}
                    className="rounded-lg bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#172554] disabled:opacity-60"
                  >
                    {passwordBusy ? 'Updating...' : 'Update Password'}
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSaveSettings} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {activeTab === 'general' && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Header Brand Name
                    </label>
                    <input
                      type="text"
                      required
                      value={draft.libraryName}
                      onChange={(e) => setDraft({ ...draft, libraryName: e.target.value })}
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Institution Line
                    </label>
                    <input
                      type="text"
                      required
                      value={draft.institutionName}
                      onChange={(e) => setDraft({ ...draft, institutionName: e.target.value })}
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700">
                      Hero Welcome Heading
                    </label>
                    <input
                      type="text"
                      required
                      value={draft.heroHeading}
                      onChange={(e) => setDraft({ ...draft, heroHeading: e.target.value })}
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700">
                      Hero Subtitle
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={draft.heroSubtitle}
                      onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 p-3 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      University Library URL
                    </label>
                    <input
                      type="url"
                      required
                      value={draft.universityLibraryUrl}
                      onChange={(e) =>
                        setDraft({ ...draft, universityLibraryUrl: e.target.value })
                      }
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 font-mono text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      CUSAT OPAC Portal URL
                    </label>
                    <input
                      type="url"
                      required
                      value={draft.opacUrl}
                      onChange={(e) => setDraft({ ...draft, opacUrl: e.target.value })}
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 font-mono text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      CUSAT Union OPAC URL
                    </label>
                    <input
                      type="url"
                      required
                      value={draft.unionOpacUrl}
                      onChange={(e) => setDraft({ ...draft, unionOpacUrl: e.target.value })}
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 font-mono text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      OPAC Search Query Template
                    </label>
                    <input
                      type="text"
                      required
                      value={draft.opacSearchTemplate}
                      onChange={(e) =>
                        setDraft({ ...draft, opacSearchTemplate: e.target.value })
                      }
                      placeholder="http://opac.cusat.ac.in/cgi-bin/koha/opac-search.pl?q={query}"
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 font-mono text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      DCS Koha Students Login OPAC Label
                    </label>
                    <input
                      type="text"
                      required
                      value={draft.dcsKohaLabel}
                      onChange={(e) =>
                        setDraft({ ...draft, dcsKohaLabel: e.target.value })
                      }
                      placeholder="DCS Koha Students Login OPAC"
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      DCS Koha Students Login OPAC URL
                    </label>
                    <input
                      type="url"
                      required
                      value={draft.dcsKohaUrl}
                      onChange={(e) =>
                        setDraft({ ...draft, dcsKohaUrl: e.target.value })
                      }
                      placeholder="http://172.16.65.240:8000/"
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 font-mono text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {activeTab === 'welcomeImages' && (
                <div className="space-y-7">
                  <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-4">
                    <h3 className="font-serif text-base font-semibold text-[#0F172A]">
                      Hero Reading Hall Photograph
                    </h3>
                    <div className="mt-3 space-y-3">
                      <ImagePickerControl
                        id="settings-hero-image"
                        label="Hero Photo"
                        value={draft.heroImageUrl}
                        allowEmptyGraphic={false}
                        showInlinePreview
                        onChange={(nextUrl) =>
                          setDraft({ ...draft, heroImageUrl: nextUrl })
                        }
                        onUploadFile={onUploadImage}
                      />
                      <div>
                        <label
                          htmlFor="settings-hero-caption"
                          className="block text-sm font-medium text-slate-700"
                        >
                          Photo Caption
                        </label>
                        <input
                          id="settings-hero-caption"
                          type="text"
                          value={draft.heroImageCaption}
                          onChange={(e) =>
                            setDraft({ ...draft, heroImageCaption: e.target.value })
                          }
                          placeholder="DCS Reading Hall · South Kalamassery Campus"
                          className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0F172A]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-serif text-base font-semibold text-[#0F172A]">
                      Welcome &amp; About Library Section
                    </h3>

                    <div>
                      <label
                        htmlFor="settings-welcome-heading"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Welcome Heading
                      </label>
                      <input
                        id="settings-welcome-heading"
                        type="text"
                        required
                        value={draft.welcomeSection.heading}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            welcomeSection: {
                              ...draft.welcomeSection,
                              heading: e.target.value,
                            },
                          })
                        }
                        className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-700">
                          Welcome Paragraphs
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              welcomeSection: {
                                ...draft.welcomeSection,
                                paragraphs: [...draft.welcomeSection.paragraphs, ''],
                              },
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline"
                        >
                          <Plus className="h-3.5 w-3.5" /> Add Paragraph
                        </button>
                      </div>
                      <div className="mt-2.5 space-y-2.5">
                        {draft.welcomeSection.paragraphs.map((paragraph, idx) => (
                          <div key={idx} className="flex gap-2">
                            <textarea
                              rows={3}
                              required
                              value={paragraph}
                              onChange={(e) => {
                                const nextParagraphs = [
                                  ...draft.welcomeSection.paragraphs,
                                ];
                                nextParagraphs[idx] = e.target.value;
                                setDraft({
                                  ...draft,
                                  welcomeSection: {
                                    ...draft.welcomeSection,
                                    paragraphs: nextParagraphs,
                                  },
                                });
                              }}
                              className="flex-1 rounded-lg border border-slate-300 p-3 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                            />
                            {draft.welcomeSection.paragraphs.length > 1 && (
                              <button
                                type="button"
                                aria-label="Remove paragraph"
                                onClick={() => {
                                  const nextParagraphs =
                                    draft.welcomeSection.paragraphs.filter(
                                      (_, i) => i !== idx
                                    );
                                  setDraft({
                                    ...draft,
                                    welcomeSection: {
                                      ...draft.welcomeSection,
                                      paragraphs: nextParagraphs,
                                    },
                                  });
                                }}
                                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-4">
                      <ImagePickerControl
                        id="settings-welcome-image"
                        label="Welcome Section Photo (optional)"
                        value={draft.welcomeSection.imageUrl}
                        allowEmptyGraphic
                        emptyGraphicLabel="Hide Welcome Photo"
                        showInlinePreview
                        onChange={(nextUrl) =>
                          setDraft({
                            ...draft,
                            welcomeSection: {
                              ...draft.welcomeSection,
                              imageUrl: nextUrl,
                            },
                          })
                        }
                        onUploadFile={onUploadImage}
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'fonts' && (
                <div className="space-y-6">
                  {/* Live Typography Specimen Preview */}
                  <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6">
                    <p className="text-xs font-medium text-[#1E3A8A]">
                      Live Font Preview · {draft.typography.headingFont} +{' '}
                      {draft.typography.bodyFont}
                    </p>
                    <h3
                      className="mt-2 text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-3xl"
                      style={{ fontFamily: getHeadingFontStack(draft.typography.headingFont) }}
                    >
                      {draft.heroHeading}
                    </h3>
                    <p
                      className="mt-2.5 max-w-2xl text-base leading-relaxed text-slate-700"
                      style={{ fontFamily: getBodyFontStack(draft.typography.bodyFont) }}
                    >
                      The Department of Computer Science Library supports teaching, learning, and
                      research across Artificial Intelligence, Data Science, Software Engineering,
                      and Cybersecurity at CUSAT.
                    </p>
                  </div>

                  {/* Quick Curated Pairings (Web + Premium System) */}
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-serif text-base font-semibold text-[#0F172A]">
                        Curated Pairings — Web &amp; Premium System Fonts
                      </h3>
                      <span className="text-xs text-slate-500">
                        System fonts render natively with zero download latency
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {CURATED_FONT_PAIRINGS.map((pairing) => {
                        const isSelected =
                          draft.typography.headingFont === pairing.headingFont &&
                          draft.typography.bodyFont === pairing.bodyFont;
                        return (
                          <button
                            key={pairing.name}
                            type="button"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                typography: {
                                  headingFont: pairing.headingFont,
                                  bodyFont: pairing.bodyFont,
                                },
                              })
                            }
                            className={`rounded-lg border p-4 text-left transition-colors ${
                              isSelected
                                ? 'border-[#1E3A8A] bg-[#EFF4FB]'
                                : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p
                                className="text-base font-semibold text-[#0F172A]"
                                style={{ fontFamily: getHeadingFontStack(pairing.headingFont) }}
                              >
                                {pairing.name}
                              </p>
                              <span className="shrink-0 font-mono text-[10px] font-medium text-slate-500">
                                {pairing.sourceLabel}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-600">{pairing.description}</p>
                            <p className="mt-2 font-mono text-[11px] text-[#1E3A8A]">
                              {pairing.headingFont} · {pairing.bodyFont}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Individual Heading & Body Font Pickers */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="settings-heading-font"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Heading &amp; Brand Font
                      </label>
                      <select
                        id="settings-heading-font"
                        value={draft.typography.headingFont}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            typography: {
                              ...draft.typography,
                              headingFont: e.target.value as HeadingFontKey,
                            },
                          })
                        }
                        className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                      >
                        <optgroup label="Premium System Fonts (Instant Load)">
                          {HEADING_FONT_OPTIONS.filter((opt) => opt.group === 'system').map(
                            (opt) => (
                              <option key={opt.key} value={opt.key}>
                                {opt.label} — {opt.styleNote}
                              </option>
                            )
                          )}
                        </optgroup>
                        <optgroup label="Academic Web Fonts">
                          {HEADING_FONT_OPTIONS.filter((opt) => opt.group === 'web').map((opt) => (
                            <option key={opt.key} value={opt.key}>
                              {opt.label} — {opt.styleNote}
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="settings-body-font"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Body &amp; Reading Font
                      </label>
                      <select
                        id="settings-body-font"
                        value={draft.typography.bodyFont}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            typography: {
                              ...draft.typography,
                              bodyFont: e.target.value as BodyFontKey,
                            },
                          })
                        }
                        className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                      >
                        <optgroup label="Premium System Fonts (Instant Load)">
                          {BODY_FONT_OPTIONS.filter((opt) => opt.group === 'system').map((opt) => (
                            <option key={opt.key} value={opt.key}>
                              {opt.label} — {opt.styleNote}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="Academic Web Fonts">
                          {BODY_FONT_OPTIONS.filter((opt) => opt.group === 'web').map((opt) => (
                            <option key={opt.key} value={opt.key}>
                              {opt.label} — {opt.styleNote}
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'banner' && (
                <div className="space-y-4">
                  <label className="flex items-center gap-3 rounded-lg border border-slate-200 bg-[#F8FAFC] p-4 text-sm font-medium text-[#0F172A]">
                    <input
                      type="checkbox"
                      checked={draft.announcement.enabled}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          announcement: {
                            ...draft.announcement,
                            enabled: e.target.checked,
                          },
                        })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-[#1E3A8A]"
                    />
                    <span>Show Top Announcement Banner across the library portal</span>
                  </label>

                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Announcement Message
                    </label>
                    <textarea
                      rows={3}
                      value={draft.announcement.message}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          announcement: {
                            ...draft.announcement,
                            message: e.target.value,
                          },
                        })
                      }
                      placeholder="e.g., Extended exam hours active this week."
                      className="mt-1.5 w-full rounded-lg border border-slate-300 p-3 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-slate-700">
                        Action Link Label (optional)
                      </label>
                      <input
                        type="text"
                        value={draft.announcement.linkLabel}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            announcement: {
                              ...draft.announcement,
                              linkLabel: e.target.value,
                            },
                          })
                        }
                        placeholder="Open Remote Access"
                        className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700">
                        Action Link URL (optional)
                      </label>
                      <input
                        type="url"
                        value={draft.announcement.linkUrl}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            announcement: {
                              ...draft.announcement,
                              linkUrl: e.target.value,
                            },
                          })
                        }
                        placeholder="https://idp.cusat.ac.in/"
                        className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 font-mono text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'libraryInfo' && (
                <div className="space-y-7">
                  {/* Opening Hours */}
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-base font-semibold text-[#0F172A]">
                        Opening Hours
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            libraryInfo: {
                              ...draft.libraryInfo,
                              hours: [
                                ...draft.libraryInfo.hours,
                                { label: 'Special Schedule', time: '09:00 AM – 05:00 PM' },
                              ],
                            },
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Row
                      </button>
                    </div>
                    <div className="mt-3 space-y-2.5">
                      {draft.libraryInfo.hours.map((row, idx) => (
                        <div key={idx} className="grid grid-cols-12 gap-2">
                          <input
                            type="text"
                            required
                            value={row.label}
                            onChange={(e) => {
                              const nextHours = [...draft.libraryInfo.hours];
                              nextHours[idx] = { ...row, label: e.target.value };
                              setDraft({
                                ...draft,
                                libraryInfo: { ...draft.libraryInfo, hours: nextHours },
                              });
                            }}
                            placeholder="Days"
                            className="col-span-6 h-10 rounded-lg border border-slate-300 px-3 text-sm"
                          />
                          <input
                            type="text"
                            required
                            value={row.time}
                            onChange={(e) => {
                              const nextHours = [...draft.libraryInfo.hours];
                              nextHours[idx] = { ...row, time: e.target.value };
                              setDraft({
                                ...draft,
                                libraryInfo: { ...draft.libraryInfo, hours: nextHours },
                              });
                            }}
                            placeholder="09:00 AM – 05:30 PM"
                            className="col-span-5 h-10 rounded-lg border border-slate-300 px-3 font-mono text-xs"
                          />
                          <button
                            type="button"
                            aria-label="Remove hour row"
                            onClick={() => {
                              const nextHours = draft.libraryInfo.hours.filter(
                                (_, i) => i !== idx
                              );
                              setDraft({
                                ...draft,
                                libraryInfo: { ...draft.libraryInfo, hours: nextHours },
                              });
                            }}
                            className="col-span-1 inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Borrowing Limits */}
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-base font-semibold text-[#0F172A]">
                        Borrowing Limits
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            libraryInfo: {
                              ...draft.libraryInfo,
                              borrowingLimits: [
                                ...draft.libraryInfo.borrowingLimits,
                                {
                                  category: 'Visiting Scholar',
                                  maxBooks: 2,
                                  duration: '14 Days',
                                  notes: 'Reference access included',
                                },
                              ],
                            },
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Category
                      </button>
                    </div>
                    <div className="mt-3 space-y-2.5">
                      {draft.libraryInfo.borrowingLimits.map((row, idx) => (
                        <div key={idx} className="grid grid-cols-12 gap-2">
                          <input
                            type="text"
                            required
                            value={row.category}
                            onChange={(e) => {
                              const next = [...draft.libraryInfo.borrowingLimits];
                              next[idx] = { ...row, category: e.target.value };
                              setDraft({
                                ...draft,
                                libraryInfo: { ...draft.libraryInfo, borrowingLimits: next },
                              });
                            }}
                            placeholder="Category"
                            className="col-span-4 h-10 rounded-lg border border-slate-300 px-3 text-sm"
                          />
                          <input
                            type="number"
                            min={1}
                            max={100}
                            required
                            value={row.maxBooks}
                            onChange={(e) => {
                              const next = [...draft.libraryInfo.borrowingLimits];
                              next[idx] = { ...row, maxBooks: Number(e.target.value) || 1 };
                              setDraft({
                                ...draft,
                                libraryInfo: { ...draft.libraryInfo, borrowingLimits: next },
                              });
                            }}
                            placeholder="Books"
                            className="col-span-2 h-10 rounded-lg border border-slate-300 px-2.5 font-mono text-sm"
                          />
                          <input
                            type="text"
                            required
                            value={row.duration}
                            onChange={(e) => {
                              const next = [...draft.libraryInfo.borrowingLimits];
                              next[idx] = { ...row, duration: e.target.value };
                              setDraft({
                                ...draft,
                                libraryInfo: { ...draft.libraryInfo, borrowingLimits: next },
                              });
                            }}
                            placeholder="14 Days"
                            className="col-span-2 h-10 rounded-lg border border-slate-300 px-2.5 text-sm"
                          />
                          <input
                            type="text"
                            value={row.notes}
                            onChange={(e) => {
                              const next = [...draft.libraryInfo.borrowingLimits];
                              next[idx] = { ...row, notes: e.target.value };
                              setDraft({
                                ...draft,
                                libraryInfo: { ...draft.libraryInfo, borrowingLimits: next },
                              });
                            }}
                            placeholder="Notes"
                            className="col-span-3 h-10 rounded-lg border border-slate-300 px-2.5 text-sm"
                          />
                          <button
                            type="button"
                            aria-label="Remove borrowing category"
                            onClick={() => {
                              const next = draft.libraryInfo.borrowingLimits.filter(
                                (_, i) => i !== idx
                              );
                              setDraft({
                                ...draft,
                                libraryInfo: { ...draft.libraryInfo, borrowingLimits: next },
                              });
                            }}
                            className="col-span-1 inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Library Rules */}
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-base font-semibold text-[#0F172A]">
                        Library Rules
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            libraryInfo: {
                              ...draft.libraryInfo,
                              rules: [...draft.libraryInfo.rules, ''],
                            },
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Rule
                      </button>
                    </div>
                    <div className="mt-3 space-y-2.5">
                      {draft.libraryInfo.rules.map((rule, idx) => (
                        <div key={idx} className="flex gap-2">
                          <input
                            type="text"
                            required
                            value={rule}
                            onChange={(e) => {
                              const next = [...draft.libraryInfo.rules];
                              next[idx] = e.target.value;
                              setDraft({
                                ...draft,
                                libraryInfo: { ...draft.libraryInfo, rules: next },
                              });
                            }}
                            placeholder="Enter library guideline..."
                            className="h-10 flex-1 rounded-lg border border-slate-300 px-3 text-sm"
                          />
                          <button
                            type="button"
                            aria-label="Remove rule"
                            onClick={() => {
                              const next = draft.libraryInfo.rules.filter((_, i) => i !== idx);
                              setDraft({
                                ...draft,
                                libraryInfo: { ...draft.libraryInfo, rules: next },
                              });
                            }}
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div>
                    <h3 className="font-serif text-base font-semibold text-[#0F172A]">
                      Contact &amp; Location
                    </h3>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={draft.libraryInfo.contact.department}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            libraryInfo: {
                              ...draft.libraryInfo,
                              contact: {
                                ...draft.libraryInfo.contact,
                                department: e.target.value,
                              },
                            },
                          })
                        }
                        placeholder="Department name"
                        className="h-10 rounded-lg border border-slate-300 px-3 text-sm"
                      />
                      <input
                        type="text"
                        required
                        value={draft.libraryInfo.contact.university}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            libraryInfo: {
                              ...draft.libraryInfo,
                              contact: {
                                ...draft.libraryInfo.contact,
                                university: e.target.value,
                              },
                            },
                          })
                        }
                        placeholder="University name"
                        className="h-10 rounded-lg border border-slate-300 px-3 text-sm"
                      />
                      <input
                        type="text"
                        required
                        value={draft.libraryInfo.contact.address}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            libraryInfo: {
                              ...draft.libraryInfo,
                              contact: {
                                ...draft.libraryInfo.contact,
                                address: e.target.value,
                              },
                            },
                          })
                        }
                        placeholder="Campus address"
                        className="h-10 rounded-lg border border-slate-300 px-3 text-sm sm:col-span-2"
                      />
                      <input
                        type="email"
                        required
                        value={draft.libraryInfo.contact.email}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            libraryInfo: {
                              ...draft.libraryInfo,
                              contact: {
                                ...draft.libraryInfo.contact,
                                email: e.target.value,
                              },
                            },
                          })
                        }
                        placeholder="dcslibrary@cusat.ac.in"
                        className="h-10 rounded-lg border border-slate-300 px-3 text-sm"
                      />
                      <input
                        type="text"
                        value={draft.libraryInfo.contact.phone}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            libraryInfo: {
                              ...draft.libraryInfo,
                              contact: {
                                ...draft.libraryInfo.contact,
                                phone: e.target.value,
                              },
                            },
                          })
                        }
                        placeholder="+91 484 257 7126"
                        className="h-10 rounded-lg border border-slate-300 px-3 font-mono text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                >
                  {error}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-[#F8FAFC] px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#1E3A8A] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#172554] disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
