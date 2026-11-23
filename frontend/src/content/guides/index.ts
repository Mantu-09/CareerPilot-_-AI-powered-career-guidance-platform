import { GuideArticle } from './types';

import { article as choose_stream_after_class_10 } from './articles/choose-stream-after-class-10';
import { article as pcm_vs_pcb_vs_pcmb } from './articles/pcm-vs-pcb-vs-pcmb';
import { article as commerce_careers_after_12th } from './articles/commerce-careers-after-12th';
import { article as how_to_choose_college_india } from './articles/how-to-choose-college-india';
import { article as understanding_nirf_rankings } from './articles/understanding-nirf-rankings';
import { article as college_placement_statistics_reality } from './articles/college-placement-statistics-reality';
import { article as fresher_resume_guide_india } from './articles/fresher-resume-guide-india';
import { article as campus_placement_preparation_plan } from './articles/campus-placement-preparation-plan';
import { article as linkedin_profile_guide_students } from './articles/linkedin-profile-guide-students';
import { article as getting_first_internship } from './articles/getting-first-internship';
import { article as josaa_round_wise_cutoff_trends } from './articles/josaa-round-wise-cutoff-trends';
import { article as neet_ug_counselling_state_vs_all_india_quota } from './articles/neet-ug-counselling-state-vs-all-india-quota';

export const allGuides: GuideArticle[] = [
  choose_stream_after_class_10, 
  pcm_vs_pcb_vs_pcmb, 
  commerce_careers_after_12th, 
  how_to_choose_college_india, 
  understanding_nirf_rankings, 
  college_placement_statistics_reality, 
  fresher_resume_guide_india, 
  campus_placement_preparation_plan, 
  linkedin_profile_guide_students, 
  getting_first_internship,
  josaa_round_wise_cutoff_trends,
  neet_ug_counselling_state_vs_all_india_quota
];

// DEV_PUBLISH_ALL override
const forcePublish = import.meta.env?.VITE_DEV_PUBLISH_ALL === 'true';

export const getAllGuides = () => allGuides;
export const getPublishedGuides = () => allGuides.filter(g => forcePublish || g.frontmatter.status === 'published');
export const getGuidesByCategory = (category: string) => getPublishedGuides().filter(g => g.frontmatter.category === category);
export const getGuideBySlug = (slug: string) => allGuides.find(g => g.frontmatter.slug === slug);
