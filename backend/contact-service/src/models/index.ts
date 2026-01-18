import ContactSubmission from './ContactSubmission.model';
import FAQ from './FAQ.model';
import SupportTicket from './SupportTicket.model';
import TicketMessage from './TicketMessage.model';
import NewsletterSubscriber from './NewsletterSubscriber.model';

// Define associations

// SupportTicket has many TicketMessages
SupportTicket.hasMany(TicketMessage, {
  foreignKey: 'ticketId',
  as: 'messages'
});

TicketMessage.belongsTo(SupportTicket, {
  foreignKey: 'ticketId',
  as: 'ticket'
});

export {
  ContactSubmission,
  FAQ,
  SupportTicket,
  TicketMessage,
  NewsletterSubscriber
};
