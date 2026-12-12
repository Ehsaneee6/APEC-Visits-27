import { useState } from 'react';
import Button from '@/components/ui/Button';
import './SlotsPage.css';


const branches = [
{
id: 'A',
code: 'U-001',
slots: [
{ id: 'A1', time: '10:00 AM – 11:00 AM', remaining: 8, capacity: 12 },
{ id: 'A2', time: '11:30 AM – 12:30 PM', remaining: 3, capacity: 12 },
{ id: 'A3', time: '1:00 PM – 2:00 PM', remaining: 0, capacity: 12 },
],
},
{
id: 'B',
code: 'U-002',
slots: [
{ id: 'B1', time: '10:30 AM – 11:30 AM', remaining: 5, capacity: 12 },
{ id: 'B2', time: '12:00 PM – 1:00 PM', remaining: 0, capacity: 12 },
{ id: 'B3', time: '1:30 PM – 2:30 PM', remaining: 9, capacity: 12 },
],
},
{
id: 'C',
code: 'U-003',
slots: [
{ id: 'C1', time: '11:00 AM – 12:00 PM', remaining: 0, capacity: 12 },
{ id: 'C2', time: '12:30 PM – 1:30 PM', remaining: 2, capacity: 12 },
{ id: 'C3', time: '2:00 PM – 3:00 PM', remaining: 6, capacity: 12 },
],
},
];

const statusFor = (remaining) =>
remaining === 0 ? 'full' : remaining <= 3 ? 'limited' : 'open';

export default function SlotsPage() {
const [branchId, setBranchId] = useState('A');
const [slotId, setSlotId] = useState(null);
const [booking, setBooking] = useState(null);

const branch = branches.find((item) => item.id === branchId);
const slot = branch.slots.find((item) => item.id === slotId);

const remainingFor = (item) =>
item.remaining - (booking?.slotId === item.id ? 1 : 0);

function selectBranch(id) {
setBranchId(id);
setSlotId(null);
}

function confirmSlot() {
if (!slot || slot.remaining === 0 || booking) return;

setBooking({
branchId,
slotId: slot.id,
time: slot.time,
});
}

function resetBooking() {
setBooking(null);
setSlotId(null);
}

return (
<section className="page slots-page">
<div className="container slots-container">

{/* Page Header */}
<header className="slots-hero">
<p className="slots-eyebrow mono">
<span /> NEXUS // ACCESS TERMINAL
</p>

<h1>
Choose your <em>slot.</em>
</h1>

<p className="slots-intro">
One event. Multiple branches.
Find the time that fits your timeline.
</p>

<div className="slots-event mono">
<span>APEC VISITS</span>
<span>7 DEC</span>
<span>FACULTY OF ENGINEERING</span>
</div>
</header>

{/* Main Terminal */}
<div className="slots-console">

<div className="slots-console-bar mono">
<span>
<span className="slots-live-dot" />
SLOT TERMINAL / ONLINE
</span>

<span className="slots-demo">
DEMO MODE · SAMPLE DATA
</span>
</div>

<div className="slots-console-body">

{/* Step 1: Branch Selection */}
<div className="slots-section-heading">
<div>
<p className="slots-kicker mono">
01 / SELECT BRANCH
</p>
<h2>Pick your timeline</h2>
</div>

<p className="slots-section-note mono">
3 BRANCHES
</p>
</div>

<div
              className="slots-branch-grid"
              role="group"
              aria-label="Select branch"
            >
{branches.map((item) => {
const active = branchId === item.id;

const open = item.slots.filter(
(s) => remainingFor(s) > 0
).length;

return (
<button
key={item.id}
type="button"
className={
'slots-branch' +
(active ? ' is-selected' : '')
}
aria-pressed={active}
disabled={!!booking}
onClick={() => selectBranch(item.id)}
>
<span className="slots-branch-top mono">
<span>UNIVERSE {item.code}</span>
<span
                        className="slots-radio"
                        aria-hidden="true"
                      />
</span>

<span className="slots-branch-name">
<span className="slots-branch-letter">
{item.id}
</span>

<span>
BRANCH<br /> {item.id}
</span>
</span>

<span className="slots-branch-foot mono">
{open} / {item.slots.length} SLOTS OPEN

<span>
{active ? 'SELECTED' : 'ACCESSIBLE'}
</span>
</span>
</button>
);
})}
</div>

{/* Step 2: Time Slot Selection */}
<div className="slots-section-heading slots-times-heading">
<div>
<p className="slots-kicker mono">
02 / SELECT TIME
</p>

<h2>Branch {branch.id} slots</h2>
</div>

<p className="slots-section-note mono">
LOCAL TIME · CAIRO
</p>
</div>

<div className="slots-legend mono">
<span>
<i className="slots-status-dot open" />
Available
</span>

<span>
<i className="slots-status-dot limited" />
Limited
</span>

<span>
<i className="slots-status-dot full" />
Fully booked
</span>
</div>

<div
className="slots-time-grid"
role="group"
aria-label={'Time slots for Branch ' + branch.id}
>
{branch.slots.map((item, index) => {
const remaining = remainingFor(item);
const status = statusFor(remaining);

return (
<button
key={item.id}
type="button"
className={
'slots-time ' +
status +
(slotId === item.id ? ' is-selected' : '')
}
disabled={remaining === 0 || !!booking}
aria-pressed={slotId === item.id}
onClick={() => setSlotId(item.id)}
>
<span className="slots-time-top mono">
<span>
SLOT {String(index + 1).padStart(2, '0')}
</span>

<span className={'slots-status ' + status}>
{status === 'open'
? 'AVAILABLE'
: status === 'limited'
? 'LIMITED'
: 'FULL'}
</span>
</span>

<span className="slots-time-label">
{item.time}
</span>

<span
                      className="slots-meter"
                      aria-hidden="true"
                    >
<span
style={{
width:
(remaining / item.capacity) * 100 + '%',
}}
/>
</span>

<span className="slots-time-bottom mono">
<span>
{remaining
? remaining + ' seats left'
: 'No seats left'}
</span>

<span>
{slotId === item.id
? '✓ SELECTED'
: remaining
? 'SELECT'
: 'LOCKED'}
</span>
</span>
</button>
);
})}
</div>

{/* Step 3: Booking Confirmation */}
<div
className={
'slots-summary' +
(booking ? ' is-confirmed' : '')
}
>
<div aria-live="polite">
<p className="slots-kicker mono">
{booking
? '✓ TRANSMISSION RECEIVED'
: '03 / CONFIRM YOUR TIMELINE'}
</p>

<h3>
{booking
? 'Demo slot reserved'
: slot
? 'Branch ' + branch.id + ' · ' + slot.time
: 'No slot selected'}
</h3>

<p>
{booking
? 'Branch ' +
booking.branchId +
' · ' +
booking.time +
' · No real reservation was made.'
: slot
? 'APEC Visits · Faculty of Engineering'
: 'Select an available slot to continue.'}
</p>
</div>

{booking ? (
<Button
                  variant="ghost"
                  onClick={resetBooking}
                >
Reset demo
</Button>
) : (
<Button
disabled={!slot}
onClick={confirmSlot}
>
Confirm slot
</Button>
)}
</div>
</div>
</div>

<p className="slots-disclaimer mono">
PREVIEW ONLY // Branch times and capacity are
illustrative, not live booking data.
</p>
</div>
</section>
);
}