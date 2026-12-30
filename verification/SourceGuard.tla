---------------------------- MODULE SourceGuard ----------------------------
(***************************************************************************)
(* The guard around one list that never stops growing. The code it follows *)
(* is src/engine/reader.ts, src/engine/guard.ts and db/audit.sql.          *)
(*                                                                         *)
(* An item is a number: item 1 was published first. The source can publish *)
(* at any moment, also while PIOS reads or while the guard checks. The     *)
(* reader can lose any items, and it always ends without an error. The     *)
(* source can fail to give back any item when the guard asks again.        *)
(*                                                                         *)
(* Left out: repeated items, texts, and wrong facts. The drill has them.   *)
(***************************************************************************)
EXTENDS Naturals

CONSTANTS
    MaxItems,   \* how many items the source publishes
    Bug         \* a set of mistakes to put in on purpose. Empty: the real guard

VARIABLES
    published,  \* the newest item of the source
    saved,      \* the items in PIOS
    bookmark,   \* the high watermark: everything up to here should be saved
    startedAt,  \* the newest item when this reading began: the end of its window
    phase,      \* "idle", "reading", "landed" or "repairing"
    screen,     \* what the client reads
    lost,       \* TRUE when this reading lost something of its window
    reported    \* TRUE when the team got a report about this reading

vars == <<published, saved, bookmark, startedAt, phase, screen, lost, reported>>

Window  == (bookmark + 1)..startedAt
Missing == IF "no_window" \in Bug
           THEN ((bookmark + 1)..published) \ saved
           ELSE Window \ saved

Init ==
    /\ published = 0 /\ saved = {} /\ bookmark = 0 /\ startedAt = 0
    /\ phase = "idle" /\ screen = "complete" /\ lost = FALSE /\ reported = FALSE

Publish ==
    /\ published < MaxItems
    /\ published' = published + 1
    /\ UNCHANGED <<saved, bookmark, startedAt, phase, screen, lost, reported>>

Start ==
    /\ phase = "idle" /\ published > bookmark
    /\ startedAt' = published
    /\ phase' = "reading" /\ lost' = FALSE /\ reported' = FALSE
    /\ UNCHANGED <<published, saved, bookmark, screen>>

(* The reader brings some of the items, or all of them, or none. *)
Read ==
    /\ phase = "reading"
    /\ \E got \in SUBSET ((bookmark + 1)..published) :
        /\ saved' = saved \cup got
        /\ lost' = (Window \ saved' # {})
    /\ phase' = "landed"
    /\ UNCHANGED <<published, bookmark, startedAt, screen, reported>>

(* The gate opens: the client reads "complete", and the bookmark moves. *)
Open ==
    /\ bookmark' = startedAt
    /\ screen' = "complete" /\ phase' = "idle"

Check ==
    /\ phase = "landed"
    /\ IF Missing = {} \/ "trust_the_reader" \in Bug
       THEN Open /\ UNCHANGED reported
       ELSE /\ screen' = "updating" /\ phase' = "repairing"
            /\ reported' = ("silent_repair" \notin Bug)
            /\ UNCHANGED bookmark
    /\ UNCHANGED <<published, saved, startedAt, lost>>

(* The guard asks again, and the source gives back any part of what is missing. Then the guard counts again. *)
Repair(got) ==
    /\ phase = "repairing"
    /\ saved' = saved \cup got
    /\ IF Missing \subseteq got \/ "no_recount" \in Bug
       THEN Open
       ELSE screen' = "incomplete" /\ UNCHANGED <<bookmark, phase>>
    /\ UNCHANGED <<published, startedAt, lost, reported>>

RepairSome == \E got \in SUBSET Missing : Repair(got)
RepairAll  == Repair(Missing)

Next == Publish \/ Start \/ Read \/ Check \/ RepairSome

(* PIOS keeps working, and a source that keeps answering answers in full at some moment. *)
Spec == Init /\ [][Next]_vars /\ WF_vars(Start) /\ WF_vars(Read) /\ WF_vars(Check) /\ SF_vars(RepairAll)

-----------------------------------------------------------------------------
(* "Complete": nothing is missing behind the bookmark. *)
NeverFalselyComplete ==
    screen = "complete" => (1..bookmark) \subseteq saved

(* Every gap leaves a report, also when it was recovered. *)
NeverSilent ==
    (phase = "idle" /\ lost) => reported

(* What was published after the reading began is not a gap. *)
NoFalseAlarm ==
    reported => lost

(* Every published item reaches PIOS in the end. *)
NothingLostForever == \A item \in 1..MaxItems : (published >= item) ~> (item \in saved)
=============================================================================
