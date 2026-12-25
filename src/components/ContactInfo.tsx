const ContactInfo = () => (
  <div style={{ margin: '30px 0' }}>
    <h3>Chris Mlinac</h3>
    <div className="contact-row">
      Email: <a href="mailto:chris@mlin.ac">chris@mlin.ac</a>
    </div>
    <div className="contact-row">
      Phone: +1<span> (512) </span>
      <span>436-0321</span>
    </div>
    <div className="contact-row">
      Twitter:{' '}
      <a href="https://twitter.com/ichbindev" target="_blank" rel="noreferrer">
        @ichbindev
      </a>
    </div>
    <div className="contact-row">
      GitHub:{' '}
      <a href="https://github.com/ichbindev" target="_blank" rel="noreferrer">
        ichbindev
      </a>
    </div>
    <div className="contact-row">Discord: casattack</div>
  </div>
);

export default ContactInfo;
