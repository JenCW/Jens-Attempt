"use client";

/**
 * Example component demonstrating ConsentTooltip usage
 * This file can be deleted or used as a reference
 */

import ConsentTooltip from "./ConsentTooltip";

export default function ConsentTooltipExample() {
  return (
    <div className="p-8 space-y-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">ConsentTooltip Examples</h1>

      {/* Example 1: Basic usage */}
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Example 1: Basic Usage</h2>
        <div className="flex items-center gap-2">
          <label htmlFor="consent-url">Consent URL</label>
          <ConsentTooltip />
        </div>
        <input
          type="url"
          id="consent-url"
          placeholder="URL of a website or document"
          className="w-full px-3 py-2 border border-border bg-background rounded"
        />
      </div>

      {/* Example 2: With form label */}
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Example 2: With Form Label</h2>
        <label htmlFor="opt-in" className="flex items-center gap-2">
          Onsent (opt-in) collected
          <ConsentTooltip />
        </label>
        <input
          type="url"
          id="opt-in"
          placeholder="URL of a website or document"
          className="w-full px-3 py-2 border border-border bg-background rounded"
        />
      </div>

      {/* Example 3: Custom content */}
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Example 3: Custom Content</h2>
        <div className="flex items-center gap-2">
          <label htmlFor="message">Message</label>
          <ConsentTooltip content="This is custom tooltip content explaining the requirements." />
        </div>
        <textarea
          id="message"
          rows={4}
          placeholder="Enter your message here"
          className="w-full px-3 py-2 border border-border bg-background rounded"
        />
      </div>

      {/* Example 4: Inline with text */}
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Example 4: Inline with Text</h2>
        <p className="text-foreground">
          Please provide proof of consent{" "}
          <ConsentTooltip className="inline-flex" />
        </p>
      </div>
    </div>
  );
}
