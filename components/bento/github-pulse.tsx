import { ArrowUpRight } from 'lucide-react';
import { githubProfile, profile } from '@/data/resume';
import { getGithubActivity } from '@/lib/github';

export async function GithubPulse() {
  const { days, languages } = await getGithubActivity();
  const activeDays = days?.filter((day) => day && day.level > 0).length;

  return (
    <section aria-labelledby="pulse-heading">
      <h3 id="pulse-heading">GitHub activity</h3>
      <a href={githubProfile} className="inline-link">@{profile.githubUsername}<ArrowUpRight size={16} aria-hidden="true" /></a>
      <div className="pulse-content">
        {days ? <>
          <div className="calendar" role="img" aria-label={`${activeDays} active days over the last 13 weeks of GitHub contributions`}>
            {days.map((day, i) => <span key={day?.date ?? i} data-level={day?.level ?? 'empty'} title={day ? `${day.date}: ${day.level === 0 ? 'No contributions' : `Activity level ${day.level} of 4`}` : undefined} />)}
          </div>
          <p className="pulse-caption"><span>Last 13 weeks</span><span>{activeDays} active days</span></p>
        </> : <p>Contribution calendar unavailable. View activity on GitHub.</p>}
        <p className="languages-heading">Top languages</p>
        {languages?.length ? <ul className="badges">{languages.map(({ name, repos }) => <li key={name} title={`${repos} public non-fork repos`}>{name}</li>)}</ul>
          : <p>{languages ? 'No public languages yet.' : 'Language breakdown unavailable.'}</p>}
      </div>
    </section>
  );
}
