const ContactInfo = () => (
  <div style={{ margin: '30px 0' }}>
    <h3>Chris Mlinac</h3>
    <div className="contact-row">
      Email: <a href="mailto:chris@mlin.ac">chris@mlin.ac</a>
    </div>
    <div className="contact-row">
      Phone: <a href="tel:+15124360321">+1 (512) 436-0321</a>
    </div>
    <div className="contact-row">
      LinkedIn:{' '}
      <a
        href="https://linkedin.com/in/cmlinac"
        target="_blank"
        rel="noreferrer"
      >
        cmlinac
      </a>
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
