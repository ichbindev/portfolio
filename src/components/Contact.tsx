import ContactForm from './ContactForm';
import ContactInfo from './ContactInfo';

const Contact = () => (
  <section
    id="contact"
    className="contact"
    aria-labelledby="contact-title"
    data-surface
  >
    <div>
      <h2 id="contact-title">What's slow and fiddly where you work?</h2>
      <ContactInfo />
    </div>
    <ContactForm />
  </section>
);

export default Contact;
