/** A field people never see. Spam programs fill it in, and the server then marks the form as spam. */
export default function SpamTrap() {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', left: -9999, width: 1, height: 1, overflow: 'hidden' }}>
      <label>Leave this empty<input name="company_website" tabIndex={-1} autoComplete="off" /></label>
    </div>
  );
}
