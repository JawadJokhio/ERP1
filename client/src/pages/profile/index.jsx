import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import MainLayout from '../../components/layout/MainLayout';
import { selectCurrentToken, setCredentials } from '../../store/slices/authSlice';
import {
  useGetMyProfileQuery,
  useRequestProfileUpdateMutation,
  useSubmitInitialProfileMutation,
} from '../../store/api/profileApiSlice';

const emptyProfile = {
  personalDetails: {
    name: '',
    fatherName: '',
    address: '',
    contact: '',
    maritalStatus: 'Single',
    religion: '',
    cnic: '',
  },
  experiences: [{ organization: '', title: '', yearsOfExperience: '' }],
  education: {
    recentEducation: '',
    certifications: [''],
  },
  emergencyContact: {
    name: '',
    relation: '',
    contact: '',
  },
  reference: {
    name: '',
    contact: '',
  },
};

const formatCnic = (value) => {
  const digits = String(value || '').replace(/\D/g, '').slice(0, 13);
  const first = digits.slice(0, 5);
  const second = digits.slice(5, 12);
  const third = digits.slice(12, 13);

  if (digits.length > 12) return `${first}-${second}-${third}`;
  if (digits.length > 5) return `${first}-${second}`;
  return first;
};

const ProfilePage = () => {
  const { data: profileResponse, isLoading } = useGetMyProfileQuery();
  const profile = profileResponse?.data;

  if (isLoading) {
    return <MainLayout><div className="p-8 font-bold text-slate-400">Loading profile...</div></MainLayout>;
  }

  return <ProfileEditor key={profile?._id} profile={profile} />;
};

const toProfileForm = (profile) => ({
  personalDetails: {
    ...emptyProfile.personalDetails,
    ...(profile?.personalDetails || {}),
    cnic: formatCnic(profile?.personalDetails?.cnic || ''),
  },
  experiences: profile?.experiences?.length ? profile.experiences : emptyProfile.experiences,
  education: {
    ...emptyProfile.education,
    ...(profile?.education || {}),
    certifications: profile?.education?.certifications?.length ? profile.education.certifications : [''],
  },
  emergencyContact: { ...emptyProfile.emergencyContact, ...(profile?.emergencyContact || {}) },
  reference: { ...emptyProfile.reference, ...(profile?.reference || {}) },
});

const ProfileEditor = ({ profile }) => {
  const dispatch = useDispatch();
  const token = useSelector(selectCurrentToken);
  const [submitInitialProfile, { isLoading: isSubmittingInitial }] = useSubmitInitialProfileMutation();
  const [requestProfileUpdate, { isLoading: isRequestingUpdate }] = useRequestProfileUpdateMutation();
  const [form, setForm] = useState(() => toProfileForm(profile));
  const isInitialProfile = profile && !profile.profileCompleted;

  const updateSection = (section, field, value) => {
    setForm(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: field === 'cnic' ? formatCnic(value) : value,
      },
    }));
  };

  const updateExperience = (index, field, value) => {
    setForm(prev => ({
      ...prev,
      experiences: prev.experiences.map((item, itemIndex) => (
        itemIndex === index ? { ...item, [field]: value } : item
      )),
    }));
  };

  const updateCertification = (index, value) => {
    setForm(prev => ({
      ...prev,
      education: {
        ...prev.education,
        certifications: prev.education.certifications.map((item, itemIndex) => (
          itemIndex === index ? value : item
        )),
      },
    }));
  };

  const addExperience = () => {
    setForm(prev => ({
      ...prev,
      experiences: [...prev.experiences, { organization: '', title: '', yearsOfExperience: '' }],
    }));
  };

  const addCertification = () => {
    setForm(prev => ({
      ...prev,
      education: {
        ...prev.education,
        certifications: [...prev.education.certifications, ''],
      },
    }));
  };

  const removeExperience = (index) => {
    setForm(prev => ({
      ...prev,
      experiences: prev.experiences.length > 1
        ? prev.experiences.filter((_, itemIndex) => itemIndex !== index)
        : prev.experiences,
    }));
  };

  const removeCertification = (index) => {
    setForm(prev => ({
      ...prev,
      education: {
        ...prev.education,
        certifications: prev.education.certifications.length > 1
          ? prev.education.certifications.filter((_, itemIndex) => itemIndex !== index)
          : prev.education.certifications,
      },
    }));
  };

  const cleanPayload = () => ({
    ...form,
    experiences: form.experiences.filter(item => item.organization || item.title || item.yearsOfExperience),
    education: {
      ...form.education,
      certifications: form.education.certifications.filter(Boolean),
    },
  });

  const handleSubmit = async () => {
    try {
      if (isInitialProfile) {
        const result = await submitInitialProfile(cleanPayload()).unwrap();
        dispatch(setCredentials({
          accessToken: token,
          user: {
            id: result.data._id,
            username: result.data.username,
            email: result.data.email,
            role: result.data.role,
            employmentType: result.data.employmentType,
            profileCompleted: result.data.profileCompleted,
          },
        }));
        alert('Profile completed successfully.');
      } else {
        await requestProfileUpdate(cleanPayload()).unwrap();
        alert('Profile update request sent to HR.');
      }
    } catch (err) {
      alert(err?.data?.message || 'Unable to submit profile.');
    }
  };

  return (
    <MainLayout>
      <div className="fade-in space-y-6">
        <header>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Profile Information</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">
            {isInitialProfile ? 'Complete this once to activate your profile.' : 'Changes will be sent to HR for approval.'}
          </p>
        </header>

        <ProfileSection title="Personal Details">
          <TextInput label="Name" value={form.personalDetails.name} onChange={value => updateSection('personalDetails', 'name', value)} />
          <TextInput label="Father Name" value={form.personalDetails.fatherName} onChange={value => updateSection('personalDetails', 'fatherName', value)} />
          <TextInput label="Address" value={form.personalDetails.address} onChange={value => updateSection('personalDetails', 'address', value)} />
          <TextInput label="Contact" value={form.personalDetails.contact} onChange={value => updateSection('personalDetails', 'contact', value)} />
          <SelectInput label="Marital Status" value={form.personalDetails.maritalStatus} onChange={value => updateSection('personalDetails', 'maritalStatus', value)} options={['Single', 'Married', 'Divorced', 'Widowed']} />
          <TextInput label="Religion" value={form.personalDetails.religion} onChange={value => updateSection('personalDetails', 'religion', value)} />
          <TextInput label="CNIC" value={form.personalDetails.cnic} maxLength={15} inputMode="numeric" onChange={value => updateSection('personalDetails', 'cnic', value)} />
        </ProfileSection>

        <ProfileSection title="Experiences">
          {form.experiences.map((item, index) => (
            <div key={index} className="grid gap-4 md:grid-cols-[1fr_1fr_1fr_auto] md:col-span-2 md:items-end">
              <TextInput label="Organisation" value={item.organization} onChange={value => updateExperience(index, 'organization', value)} />
              <TextInput label="Title" value={item.title} onChange={value => updateExperience(index, 'title', value)} />
              <TextInput label="Years Of Experience" value={item.yearsOfExperience} onChange={value => updateExperience(index, 'yearsOfExperience', value)} />
              {form.experiences.length > 1 && (
                <button
                  onClick={() => removeExperience(index)}
                  className="h-12 rounded-xl border border-rose-200 px-4 text-sm font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-300 dark:hover:bg-rose-500/10"
                >
                  Cancel
                </button>
              )}
            </div>
          ))}
          <button onClick={addExperience} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">Add another experience</button>
        </ProfileSection>

        <ProfileSection title="Education">
          <TextInput label="Recent Education" value={form.education.recentEducation} onChange={value => updateSection('education', 'recentEducation', value)} />
          {form.education.certifications.map((item, index) => (
            <div key={index} className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
              <TextInput label="Certification" value={item} onChange={value => updateCertification(index, value)} />
              {form.education.certifications.length > 1 && (
                <button
                  onClick={() => removeCertification(index)}
                  className="h-12 rounded-xl border border-rose-200 px-4 text-sm font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-300 dark:hover:bg-rose-500/10"
                >
                  Cancel
                </button>
              )}
            </div>
          ))}
          <button onClick={addCertification} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">Add another certification</button>
        </ProfileSection>

        <ProfileSection title="Emergency Contact">
          <TextInput label="Name" value={form.emergencyContact.name} onChange={value => updateSection('emergencyContact', 'name', value)} />
          <TextInput label="Relation" value={form.emergencyContact.relation} onChange={value => updateSection('emergencyContact', 'relation', value)} />
          <TextInput label="Contact" value={form.emergencyContact.contact} onChange={value => updateSection('emergencyContact', 'contact', value)} />
        </ProfileSection>

        <ProfileSection title="Reference Optional">
          <TextInput label="Name" value={form.reference.name} onChange={value => updateSection('reference', 'name', value)} />
          <TextInput label="Contact" value={form.reference.contact} onChange={value => updateSection('reference', 'contact', value)} />
        </ProfileSection>

        <div className="flex justify-end">
          <button
            onClick={handleSubmit}
            disabled={isSubmittingInitial || isRequestingUpdate}
            className="rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-black text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {isInitialProfile ? 'Complete Profile' : 'Send Update Request'}
          </button>
        </div>
      </div>
    </MainLayout>
  );
};

const ProfileSection = ({ title, children }) => (
  <section className="glass-card p-6 dark:bg-slate-900 dark:border dark:border-slate-700">
    <h2 className="mb-5 text-lg font-black text-slate-900 dark:text-white">{title}</h2>
    <div className="grid gap-4 md:grid-cols-2">{children}</div>
  </section>
);

const TextInput = ({ label, value, onChange, maxLength, inputMode }) => (
  <label className="block">
    <span className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</span>
    <input
      value={value || ''}
      maxLength={maxLength}
      inputMode={inputMode}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
    />
  </label>
);

const SelectInput = ({ label, value, onChange, options }) => (
  <label className="block">
    <span className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</span>
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
    >
      {options.map(option => <option key={option} value={option}>{option}</option>)}
    </select>
  </label>
);

export default ProfilePage;
