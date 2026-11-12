process.env.NODE_ENV = 'test';

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { formatInrIndian } from '../../services/college-finder/formatInr';
import {
  auditChatHallucinations,
  ADVISOR_SYSTEM_PROMPT,
  buildSafeDegradedResponse,
} from '../../services/college-finder/cfChat.service';
import {
  invokeAgentV2ModelTurn,
  resolveAgentV2GroundedText,
  ADVISOR_RATE_LIMIT_MESSAGE,
  AGENT_V2_SYSTEM_PROMPT,
} from '../../services/college-finder/cfAgentV2.service';
import {
  auditAndGroundNarrativeText,
  UNGROUNDED_FIGURE_FALLBACK_TEXT,
} from '../../services/college-finder/cfClaimGroundingValidator';

describe('Indian Currency Formatting, eval-fact-08 Grounding & Gemini 429 Handling', () => {
  it('formats sub-lakh, lakh, and crore INR figures cleanly', () => {
    assert.strictEqual(formatInrIndian(1950000), '₹19.5 lakh');
    assert.strictEqual(formatInrIndian(12000000), '₹1.2 crore');
    assert.strictEqual(formatInrIndian(200000), '₹2 lakh');
    assert.strictEqual(formatInrIndian(10000000), '₹1 crore');
    assert.strictEqual(formatInrIndian(12500000), '₹1.25 crore');
    assert.strictEqual(formatInrIndian(45000), '₹45,000');
    assert.strictEqual(formatInrIndian(0), '₹0');
    assert.strictEqual(formatInrIndian(null), null);
    assert.strictEqual(formatInrIndian(undefined), null);
    assert.strictEqual(formatInrIndian(-100), null);
  });

  it('prompts explicitly instruct the Advisor never to convert units and to copy pre-formatted strings verbatim', () => {
    assert.ok(AGENT_V2_SYSTEM_PROMPT.includes('NEVER convert currency'));
    assert.ok(ADVISOR_SYSTEM_PROMPT.includes('NEVER convert currency'));
    assert.ok(AGENT_V2_SYSTEM_PROMPT.includes('₹19.5 lakh'));
    assert.ok(ADVISOR_SYSTEM_PROMPT.includes('₹1.2 crore'));
  });

  it('auditChatHallucinations accepts ₹19.5 lakh / ₹1.2 crore for raw INR numbers and rejects 10x eval-fact-08 conversion error', () => {
    const allowed = new Set<number>([1950000, 12000000]);
    assert.strictEqual(
      auditChatHallucinations('The median package is ₹19.5 lakh and highest package is ₹1.2 crore.', new Set(allowed)),
      true,
    );
    assert.strictEqual(
      auditChatHallucinations(
        'Based on the provided data, the median salary for IIT Kharagpur graduates is ₹19,500,000 (or ₹19.5 Lakhs).',
        new Set(allowed),
      ),
      false,
    );
  });

  it('produces safe end-user text when eval-fact-08 ungrounded claim is flagged (Agent v2 + v1 degraded)', () => {
    const evalFact08Text =
      'Based on the provided data, the median salary for IIT Kharagpur graduates is ₹19,500,000 (or ₹19.5 Lakhs).';
    const v2Audit = auditAndGroundNarrativeText(evalFact08Text, {
      factIds: ['fact:iit-kharagpur:median_salary'],
      numbers: [1950000, 19.5],
      dates: [],
      names: ['IIT Kharagpur'],
      credentials: [],
      factsList: [],
    });
    assert.strictEqual(v2Audit.neutralizedCount, 1);
    assert.strictEqual(
      v2Audit.groundedText,
      UNGROUNDED_FIGURE_FALLBACK_TEXT,
    );
    assert.strictEqual(
      UNGROUNDED_FIGURE_FALLBACK_TEXT,
      "I couldn't confirm this figure from our data, so I won't state it.",
    );
    assert.ok(!UNGROUNDED_FIGURE_FALLBACK_TEXT.toLowerCase().includes('verified'));

    const v2PreferredDegraded = resolveAgentV2GroundedText(
      evalFact08Text,
      {
        factIds: ['fact:iit-kharagpur:median_salary'],
        numbers: [1950000, 19.5],
        dates: [],
        names: ['IIT Kharagpur'],
        credentials: [],
        factsList: [],
      },
      [
        {
          toolName: 'get_college',
          data: {
            found: true,
            college: {
              name: 'Indian Institute of Technology Kharagpur',
              median_salary: 1950000,
              median_salary_display: '₹19.5 lakh',
            },
          },
          groundedFacts: {
            factIds: ['fact:iit-kharagpur:median_salary'],
            numbers: [1950000],
            dates: [],
            names: ['Indian Institute of Technology Kharagpur'],
            credentials: [],
            factsList: [],
          },
          sources: [],
        },
      ],
    );
    assert.ok(v2PreferredDegraded.finalText.includes('₹19.5 lakh'));
    assert.ok(!v2PreferredDegraded.finalText.includes('19,500,000'));
    assert.ok(!v2PreferredDegraded.finalText.toLowerCase().includes('verified'));

    const v1Safe = buildSafeDegradedResponse([
      {
        toolName: 'get_college',
        data: {
          found: true,
          identity: { name: 'Indian Institute of Technology Kharagpur', location: 'Kharagpur, west bengal', type: 'government' },
          placements: [{ year: 2024, median_salary_inr: 1950000, source: 'NIRF DCS' }],
        },
        groundedFacts: { numbers: [1950000], names: ['Indian Institute of Technology Kharagpur'] },
      },
    ]);
    assert.ok(v1Safe.text.includes('₹19.5 lakh'));
    assert.ok(!v1Safe.text.includes('19,500,000'));
  });

  it('falls back from primary Gemini model to fallback model on mocked 429', async () => {
    const calledUrls: string[] = [];
    const res = await invokeAgentV2ModelTurn({
      selectedModel: 'gemini-3.6-flash',
      fallbackModel: 'gemini-3.5-flash-lite',
      systemPrompt: 'sys',
      toolsPrompt: 'tools',
      iterationUserPrompt: 'user',
      geminiApiKey: 'test-key',
      postFn: async (url) => {
        calledUrls.push(url);
        if (url.includes('gemini-3.6-flash')) {
          const err: any = new Error('Request failed with status code 429');
          err.response = { status: 429, data: { error: { status: 'RESOURCE_EXHAUSTED' } } };
          throw err;
        }
        return { data: { candidates: [{ content: { parts: [{ text: 'IIT Bombay tuition is ₹2 lakh.' }] } }] } };
      },
    });
    assert.strictEqual(res.ok, true);
    assert.strictEqual(res.modelUsed, 'gemini-3.5-flash-lite');
    assert.strictEqual(res.rateLimited, true);
    assert.strictEqual(res.text, 'IIT Bombay tuition is ₹2 lakh.');
    assert.strictEqual(calledUrls.length, 2);
  });

  it('returns friendly message with no stack trace and no wrong answer when both primary and fallback return 429', async () => {
    const calledUrls: string[] = [];
    const res = await invokeAgentV2ModelTurn({
      selectedModel: 'gemini-3.6-flash',
      fallbackModel: 'gemini-3.5-flash-lite',
      systemPrompt: 'sys',
      toolsPrompt: 'tools',
      iterationUserPrompt: 'What is IIT Bombay cutoff?',
      geminiApiKey: 'test-key',
      postFn: async (url) => {
        calledUrls.push(url);
        const err: any = new Error('Too Many Requests: quota exceeded');
        err.response = { status: 429, data: { error: { status: 'RESOURCE_EXHAUSTED', message: 'Quota exceeded' } } };
        err.stack = 'Error: Too Many Requests\n    at secret/internal/stack.ts:42:10';
        throw err;
      },
    });
    assert.strictEqual(res.ok, false);
    assert.strictEqual(res.rateLimited, true);
    assert.strictEqual(calledUrls.length, 2);
    assert.ok(calledUrls[0].includes('gemini-3.6-flash'));
    assert.ok(calledUrls[1].includes('gemini-3.5-flash-lite'));
    assert.strictEqual(res.userMessage, ADVISOR_RATE_LIMIT_MESSAGE);
    assert.ok(res.userMessage?.toLowerCase().includes('rate limit'));
    assert.ok(!res.userMessage?.includes('stack.ts'));
    assert.ok(!res.userMessage?.includes('Error:'));
    assert.ok(!/\d{4,}/.test(res.userMessage || ''), 'Friendly 429 message must not fabricate ranks/salaries');
  });
});
