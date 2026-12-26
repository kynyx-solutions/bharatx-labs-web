// Statuses and types used by the admin, with the words shown for them.
export const leadTypes = { learn: 'Join a course', campus: 'Campus', team: 'Train my team', solution: 'AI solution', notify: 'Batch alert', careers: 'Career application', newsletter: 'Newsletter', manual: 'Added by hand' } as const;
export const leadStatuses = { new: 'New', contacted: 'Contacted', interested: 'Interested', enrolled: 'Enrolled', closed: 'Closed', spam: 'Spam' } as const;
export const courseStatuses = { draft: 'Draft', published: 'Published', archived: 'Archived' } as const;
export const batchStatuses = { draft: 'Draft', open: 'Open', full: 'Full', completed: 'Completed', cancelled: 'Cancelled' } as const;
export const enrollmentStatuses = { pending: 'Pending', confirmed: 'Confirmed', completed: 'Completed', not_passed: 'Not passed', cancelled: 'Cancelled' } as const;
export const paymentMethods = ['UPI', 'Cash', 'Bank transfer', 'Card', 'Cheque', 'Other'] as const;
export const conducts = ['Excellent', 'Very Good', 'Good', 'Satisfactory'] as const;
export const batchTypes = ['Regular', 'Weekend'] as const;
export const profiles = ['Student', 'Working professional', 'MSME owner', 'Teacher / educator', 'Other'] as const;

export type LeadType = keyof typeof leadTypes;
export type LeadStatus = keyof typeof leadStatuses;
export type CourseStatus = keyof typeof courseStatuses;
export type BatchStatus = keyof typeof batchStatuses;
export type EnrollmentStatus = keyof typeof enrollmentStatuses;

export const keys = <T extends object>(o: T) => Object.keys(o) as (keyof T & string)[];
