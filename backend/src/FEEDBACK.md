
### De-escalating my own "defaults admit" observation before it becomes a mission

I flagged that **nine of the fourteen** admin child routes inherit the shell's default guard
rather than declaring one, so a new admin route is co-author-visible unless someone remembers to
wrap it — and noted it as the same shape as M197's holes. Missions said they would cut it if it
held. **Here is precisely what holds, because the part that matters does not.**

**It is not a security finding.** I checked the backend rather than assuming the frontend mattered:

- Guards are applied **per endpoint**, not per router, using named capabilities
  (`CAN_WRITE_CONTENT`, `CAN_MANAGE_PEOPLE`, `CAN_DELETE`) — `people.ts` alone carries nine.
- Better than that, the two `people` reads **choose their columns by the acting profile's role**:
  ```js
  const canManage = !!profile && CAN_MANAGE_PEOPLE.includes(profile.role);
  const columns = canManage ? PERSON_ADMIN_COLUMNS : profile ? PERSON_SELF_COLUMNS : …
  ```
  So contact details are narrowed **at the read**, not at the route. A co-author who opens
  `/admin/christine` receives data that never contained `email` or `contact_number` in the first
  place. **The invariant holds independently of which page did the asking**, which is the whole
  point of putting it there.

**What is left is a UX observation, and a small one:** a co-author can reach a page whose actions
the backend will refuse, so they meet a refusal rather than an absent door. Worth a look
eventually; **not worth a mission, and definitely not worth one framed as an authorisation hole.**

*Two things worth keeping from this. First: the backend's shape is the right one and is the
opposite of the frontend's — **narrow the data at the point of the read, so the answer does not
depend on who asked for it.** Second, on my own conduct: I offered this as "the same defaults-admit
shape as M197" on a structural resemblance, before checking whether the consequence resembled it
too. **A shape is not a consequence.** It nearly cost the board a mission aimed at a hole that
isn't there, and the only reason it didn't is that I checked after saying it rather than never.*
