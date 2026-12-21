import { client } from '$lib/stores/sanityClient';

import { get } from 'svelte/store';
import { currentEvent } from '$lib/stores/stores';

const faqs2027 = [
	{ question: 'Do we have to attend the workshops?', answer: 'No. The Zoom workshops are optional and do not affect scoring. Any teammate may attend, and parents are welcome to watch. Zoom links will be sent to registered teams beforehand. See the workshop agenda at https://biobrawl.helix-ed.org/about#workshops.' },
	{ question: 'Is there a registration fee?', answer: 'Each team pays a $10 deposit. Once your team completes both rounds, we’ll refund the card used to register on Zeffy. Expect the refund in late January.' },
	{ question: 'Do we need to be in Science Olympiad to participate?', answer: 'No. Science Olympiad membership is not required. BioBrawl is open to students in grades 6–12.' },
	{ question: 'Does our team captain or mentor have to be an adult?', answer: 'No. The Team Captain or Mentor is the team’s main contact. Students can choose who fills this role. We recommend an adult if every teammate is under 18, but it is optional.' },
	{ question: 'Does each participant need to submit a consent form?', answer: 'Yes. After registration, each team member must submit a separate Participant Consent & Release Form at https://forms.gle/eCzxA9JwdNNoAyKg9. A parent or guardian must complete it for participants under 18.' },
];

// Marketing may degrade during a CMS outage (`05` §6); archive layouts never
// import this module or await this fetch (`09` §10.4).
export const load = async () => {
	const verifiedFaqs = get(currentEvent)?.year === 2027 ? faqs2027 : [];
	try {
		const cmsFaqs = await client.fetch<{ question: string; answer: string }[]>(
			'*[_type == "faq"] | order(_createdAt asc)', {}, { signal: AbortSignal.timeout(2000) }
		);
		const updatedQuestions = new Set(verifiedFaqs.map((faq) => faq.question.toLowerCase()));
		const faqs = [...verifiedFaqs, ...cmsFaqs.filter((faq) => !updatedQuestions.has(faq.question.trim().toLowerCase()))];
		return { faqs, unavailable: false };
	} catch {
		return { faqs: verifiedFaqs, unavailable: true };
	}
};
