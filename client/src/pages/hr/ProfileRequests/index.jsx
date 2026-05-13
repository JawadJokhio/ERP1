import MainLayout from '../../../components/layout/MainLayout';
import { useGetProfileRequestsQuery, useReviewProfileRequestMutation } from '../../../store/api/profileApiSlice';

const fieldLabels = {
  name: 'Name',
  fatherName: 'Father Name',
  address: 'Address',
  contact: 'Contact',
  maritalStatus: 'Marital Status',
  religion: 'Religion',
  cnic: 'CNIC',
  organization: 'Organisation',
  title: 'Title',
  yearsOfExperience: 'Years Of Experience',
  recentEducation: 'Recent Education',
  certifications: 'Certifications',
  relation: 'Relation',
};

const ProfileRequestsPage = () => {
  const { data: response, isLoading } = useGetProfileRequestsQuery();
  const [reviewProfileRequest, { isLoading: isReviewing }] = useReviewProfileRequestMutation();
  const requests = response?.data || [];

  const handleReview = async (id, status) => {
    try {
      await reviewProfileRequest({ id, status }).unwrap();
      alert(`Request ${status.toLowerCase()}.`);
    } catch (err) {
      alert(err?.data?.message || 'Unable to review request.');
    }
  };

  return (
    <MainLayout>
      <div className="fade-in">
        <header className="mb-8">
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Profile Requests</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Submitted employee profile forms waiting for HR approval.</p>
        </header>

        <div className="space-y-4">
          {isLoading ? (
            <div className="glass-card p-8 text-center font-bold text-slate-400">Loading requests...</div>
          ) : requests.length === 0 ? (
            <div className="glass-card p-8 text-center font-bold text-slate-400">No pending profile requests.</div>
          ) : (
            requests.map(request => (
              <article key={request._id} className="glass-card p-6 dark:bg-slate-900 dark:border dark:border-slate-700">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Request From</div>
                    <h2 className="mt-1 text-lg font-black text-slate-900 dark:text-white">{request.user?.username || 'Unknown Employee'}</h2>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      {request.user?.email || 'No email'} · {request.user?.role || 'Employee'}
                    </p>
                    <p className="mt-2 text-xs font-bold text-slate-400">
                      Submitted by {request.requestedBy?.username || request.user?.username || 'employee'} on {new Date(request.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleReview(request._id, 'Rejected')}
                      disabled={isReviewing}
                      className="rounded-xl border border-rose-200 px-4 py-2 text-sm font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-60"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => handleReview(request._id, 'Approved')}
                      disabled={isReviewing}
                      className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                      Approve
                    </button>
                  </div>
                </div>

                <div className="mt-6 space-y-5">
                  <ReadOnlySection title="Personal Details" data={request.changes?.personalDetails} />
                  <ExperienceSection experiences={request.changes?.experiences} />
                  <EducationSection education={request.changes?.education} />
                  <ReadOnlySection title="Emergency Contact" data={request.changes?.emergencyContact} />
                  <ReadOnlySection title="Reference Optional" data={request.changes?.reference} />
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </MainLayout>
  );
};

const ReadOnlySection = ({ title, data }) => {
  const entries = Object.entries(data || {}).filter(([, value]) => value);
  if (entries.length === 0) return null;

  return (
    <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
      <h3 className="mb-3 text-sm font-black text-slate-900 dark:text-white">{title}</h3>
      <div className="grid gap-3 md:grid-cols-2">
        {entries.map(([key, value]) => (
          <ReadOnlyField key={key} label={fieldLabels[key] || key} value={value} />
        ))}
      </div>
    </section>
  );
};

const ExperienceSection = ({ experiences }) => {
  const rows = (experiences || []).filter(item => item.organization || item.title || item.yearsOfExperience);
  if (rows.length === 0) return null;

  return (
    <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
      <h3 className="mb-3 text-sm font-black text-slate-900 dark:text-white">Experiences</h3>
      <div className="space-y-3">
        {rows.map((item, index) => (
          <div key={index} className="grid gap-3 rounded-xl bg-white p-3 dark:bg-slate-900 md:grid-cols-3">
            <ReadOnlyField label="Organisation" value={item.organization} />
            <ReadOnlyField label="Title" value={item.title} />
            <ReadOnlyField label="Years Of Experience" value={item.yearsOfExperience} />
          </div>
        ))}
      </div>
    </section>
  );
};

const EducationSection = ({ education }) => {
  if (!education?.recentEducation && !education?.certifications?.length) return null;

  return (
    <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
      <h3 className="mb-3 text-sm font-black text-slate-900 dark:text-white">Education</h3>
      <div className="grid gap-3 md:grid-cols-2">
        <ReadOnlyField label="Recent Education" value={education.recentEducation} />
        <ReadOnlyField label="Certifications" value={(education.certifications || []).join(', ')} />
      </div>
    </section>
  );
};

const ReadOnlyField = ({ label, value }) => (
  <div>
    <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</div>
    <div className="mt-1 text-sm font-bold text-slate-800 dark:text-slate-100">{value || '-'}</div>
  </div>
);

export default ProfileRequestsPage;
