import ContactForm from './ContactForm';
import ContactInfo from './ContactInfo';

const Contact = () => (
  <div className="contact">
    <ContactForm />
    <div>
      <h3>Or reach me directly</h3>
      <ContactInfo />
    </div>
  </div>
);

export default Contact;
