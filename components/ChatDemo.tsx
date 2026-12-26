const steps = ['Reads the message', 'Checks stock: 340 units free', 'Checks the delivery route', 'Writes the reply'];

/** Example of an AI agent answering a customer. Plays once on scroll (`data-anim="chat"`). Styles: `.chat-demo` in globals.css. */
export default function ChatDemo() {
  return (
    <div className="chat-demo" data-anim="chat">
      <div className="chat-demo__intro">
        <h3 className="h2">A customer writes. Your AI agent handles it.</h3>
        <p>It reads the enquiry, checks your own records and replies in seconds. You decide what it can send without asking you.</p>
        <ol>
          {steps.map((s) => (
            <li key={s}>
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none"><circle cx="11" cy="11" r="11" fill="currentColor" /><path d="M6.5 11.4l3 3 6-6.4" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              {s}
            </li>
          ))}
        </ol>
      </div>
      <figure className="chat-demo__phone">
        <figcaption>Example conversation</figcaption>
        <p className="chat-demo__in">Hi, do you have 200 units? I need them by Friday.</p>
        <div className="chat-demo__reply">
          <span className="chat-demo__typing" aria-hidden="true"><i /><i /><i /></span>
          <p className="chat-demo__out">Yes, 200 units are ready. We can deliver on Thursday. Shall I send a quote?</p>
        </div>
        <p className="chat-demo__in">Yes please</p>
        <p className="chat-demo__out chat-demo__file">Quotation.pdf</p>
      </figure>
    </div>
  );
}
