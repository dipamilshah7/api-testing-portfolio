import { APIRequestContext, APIResponse, test } from '@playwright/test';
import { XMLParser } from 'fast-xml-parser';
import { CalculatorOperation } from '../types';

const NAMESPACE = 'http://tempuri.org/';

export interface SoapResult {
  response: APIResponse;
  /** The operation's result, e.g. AddResult, when the call succeeded. */
  result?: number;
  /** The SOAP fault message, when the server reported an error instead. */
  fault?: string;
}

/**
 * Client for the public DNE Online calculator SOAP service (http://www.dneonline.com/calculator.asmx).
 *
 * SOAP always uses POST, sends an XML envelope, and names the operation in the SOAPAction header.
 * A SOAP failure arrives as a <Fault> element in the body, so the client parses both outcomes.
 */
export class CalculatorClient {
  private readonly parser = new XMLParser({ removeNSPrefix: true });

  constructor(private readonly request: APIRequestContext, private readonly url: string) {}

  async call(operation: CalculatorOperation, intA: number | string, intB: number | string): Promise<SoapResult> {
    return test.step(`SOAP ${operation}(${intA}, ${intB})`, async () => {
      const response = await this.request.post(this.url, {
        headers: {
          'Content-Type': 'text/xml; charset=utf-8',
          SOAPAction: `${NAMESPACE}${operation}`,
        },
        data: buildEnvelope(operation, intA, intB),
      });

      const body = this.parser.parse(await response.text())?.Envelope?.Body;
      const value = body?.[`${operation}Response`]?.[`${operation}Result`];
      return {
        response,
        result: value === undefined ? undefined : Number(value),
        fault: body?.Fault?.faultstring,
      };
    });
  }
}

export function buildEnvelope(operation: CalculatorOperation, intA: number | string, intB: number | string): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <${operation} xmlns="${NAMESPACE}">
      <intA>${intA}</intA>
      <intB>${intB}</intB>
    </${operation}>
  </soap:Body>
</soap:Envelope>`;
}
