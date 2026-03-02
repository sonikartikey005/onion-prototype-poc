import { XMLParser } from 'fast-xml-parser';

type ParsedTest = {
  suite: string;
  name: string;
  status: 'passed' | 'failed' | 'skipped';
  durationSec: number;
  failureMessage?: string;
  stackTrace?: string;
};

export function parseJUnitXml(xmlText: string): ParsedTest[] {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '',
  });

  const doc = parser.parse(xmlText);

  // JUnit XML can be <testsuites> or <testsuite>
  const suitesRaw = doc.testsuites?.testsuite ?? doc.testsuite ?? [];
  const suites = Array.isArray(suitesRaw) ? suitesRaw : [suitesRaw];

  const out: ParsedTest[] = [];

  for (const s of suites) {
    const suiteName = s.name || 'default-suite';
    const casesRaw = s.testcase ?? [];
    const cases = Array.isArray(casesRaw) ? casesRaw : [casesRaw];

    for (const tc of cases) {
      const name = tc.name || 'unknown-test';
      const durationSec = Number(tc.time || 0);

      let status: ParsedTest['status'] = 'passed';
      let failureMessage: string | undefined;
      let stackTrace: string | undefined;

      if (tc.skipped) status = 'skipped';
      if (tc.failure || tc.error) {
        status = 'failed';
        const f = tc.failure || tc.error;
        if (typeof f === 'string') {
          failureMessage = 'failed';
          stackTrace = f;
        } else {
          failureMessage = f.message || f.type || 'failed';
          stackTrace = f['#text'] || '';
        }
      }

      out.push({
        suite: suiteName,
        name,
        status,
        durationSec,
        failureMessage,
        stackTrace,
      });
    }
  }

  return out;
}
