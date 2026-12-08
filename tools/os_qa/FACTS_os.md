# FACTS_os.md: the only permitted fact base for "Operating Systems, from first principles"

Built 2026-12-07 by reading primary sources: Linux man pages (man7.org), Linux kernel documentation (docs.kernel.org)
and kernel source (github.com/torvalds/linux, master branch, read 2026-12-07), the RISC-V privileged specification
source, the original papers where they are open (USENIX, ASPLOS), and the textbook *Operating Systems: Three Easy
Pieces* (Arpaci-Dusseau, OSTEP, v1.10, pages.cs.wisc.edu/~remzi/OSTEP/) for worked examples and for history the book
attributes with a citation.

Rule for writers: a name, date, version, number or claim about a real system, paper or incident appears in a page
only if it is here with tag [V]. Textbook mechanisms derived on the page (a page-table walk, round robin, a journal
replay) need no entry; numbers the page computes come from `checks/NN.js`. Never cite item codes (A3, F2) in a page.

Tags
- [V] verified: read in the primary source named on the item; the quote is from that source.
- [~] partly verified: the source is secondary (usually OSTEP citing the original) or covers only part of the claim.
  Usable only with the hedge given on the item.
- CNV could not verify: do not state it.

Quotes are short excerpts. "OSTEP ch. N" means the chapter PDF named on the item.

---------------------------------------------------------------------

## A. The machine, privilege and the kernel's doors (lessons 01–03)

**A1. RISC-V privilege levels** [V]
- Three levels are defined: 0 User/Application (U), 1 Supervisor (S), 3 Machine (M); 2 is reserved. "attempts to
  perform operations not permitted by the current privilege mode will cause an exception to be raised."
  Systems running Unix-like operating systems implement M, S, U.
- Source: RISC-V Privileged Architecture, `src/priv/intro.adoc` ("Privilege Levels" table),
  https://github.com/riscv/riscv-isa-manual/blob/main/src/priv/intro.adoc

**A2. Limited direct execution (the textbook name for the lesson 02 design)** [V]
- OSTEP ch. 6 names the technique "limited direct execution": run the program directly on the CPU, but with
  restricted operations (user mode, traps into the kernel) and a timer interrupt so the OS regains control.
  "The addition of a timer interrupt gives the OS the ability to run again on a CPU even if processes act in a
  non-cooperative fashion."
- Source: OSTEP ch. 6 "Mechanism: Limited Direct Execution", https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-mechanisms.pdf

**A3. Cost of a system call and a context switch, as measured in 1996** [V] (as OSTEP reports it)
- "lmbench [MS96] ... in 1996 running Linux 1.3.37 on a 200-MHz P6 CPU, system calls took roughly 4 microseconds,
  and a context switch roughly 6 microseconds [MS96]. Modern systems perform almost an order of magnitude better,
  with sub-microsecond results on systems with 2- or 3-GHz processors."
- Use: as the historical anchor and the "sub-microsecond today" statement exactly as OSTEP words it. Do not invent a
  modern figure.
- Source: OSTEP ch. 6, cpu-mechanisms.pdf (citing McVoy & Staelin, "lmbench: Portable Tools for Performance
  Analysis", USENIX 1996).

**A4. Linux timer frequency choices** [V]
- `kernel/Kconfig.hz` offers HZ_100, HZ_250, HZ_300, HZ_1000; `default HZ_250`.
- Source: https://github.com/torvalds/linux/blob/master/kernel/Kconfig.hz

**A5. x86-64 Linux system call numbers and convention** [V]
- `arch/x86/entry/syscalls/syscall_64.tbl`: 0 read, 1 write, 2 open, 3 close, 9 mmap, 39 getpid, 56 clone, 57 fork,
  59 execve, 60 exit, 61 wait4, 202 futex.
- syscall(2): on x86-64 the instruction is `syscall`, the system call number goes in `rax`, the return value in
  `rax`; arguments in rdi, rsi, rdx, r10, r8, r9.
- Sources: https://github.com/torvalds/linux/blob/master/arch/x86/entry/syscalls/syscall_64.tbl ;
  https://man7.org/linux/man-pages/man2/syscall.2.html

**A6. The vDSO: some "system calls" avoid the trap** [V]
- vdso(7): "Making system calls can be slow. In x86 32-bit systems, you can trigger a software interrupt (int $0x80)
  ... this instruction is expensive: it goes through the full interrupt-handling paths in the processor's microcode
  as well as in the kernel." For gettimeofday "the kernel arranges for the information required to answer this
  question to be placed in memory the process can access. Now a call to gettimeofday(2) changes from a system call
  to a normal function call and a few memory accesses."
- Source: https://man7.org/linux/man-pages/man7/vdso.7.html

**A7. Process states shown by ps** [V]
- ps(1) PROCESS STATE CODES: "D uninterruptible sleep (usually I/O)", "R running or runnable (on run queue)",
  "S interruptible sleep (waiting for an event to complete)", "T stopped by job control signal",
  "Z defunct ("zombie") process, terminated but not reaped by its parent".
- Source: https://man7.org/linux/man-pages/man1/ps.1.html (section "PROCESS STATE CODES")

**A8. The process descriptor points at its memory context** [V]
- Kernel docs, page tables: "each userspace process in the system also has its own memory context and thus its own
  pgd, found in struct mm_struct which in turn is referenced to in each struct task_struct."
- Source: https://docs.kernel.org/mm/page_tables.html

**A9. The cooperative approach, and where it was used** [~] (OSTEP's statement and citations)
- OSTEP ch. 6: "One approach that some systems have taken in the past (for example, early versions of the Macintosh
  operating system [M11], or the old Xerox Alto system [A79]) is known as the cooperative approach. In this style, the
  OS trusts the processes of the system to behave reasonably." "in the cooperative approach, your only recourse when a
  process gets stuck in an infinite loop is to resort to the age-old solution to all problems in computer systems:
  reboot the machine."
- Use: "OSTEP notes that early Macintosh systems and the Xerox Alto worked this way"; no dates or version numbers.
- Source: OSTEP ch. 6, https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-mechanisms.pdf

## B. Address translation, page tables, the TLB (lessons 04–05)

**B1. x86-64 page size and table geometry in Linux** [V]
- `arch/x86/Kconfig` selects `HAVE_PAGE_SIZE_4KB` (4 KiB base pages). `arch/x86/include/asm/pgtable_64_types.h`:
  `PTRS_PER_PGD 512`, `PTRS_PER_PUD 512`, `PTRS_PER_PMD 512`, `PTRS_PER_PTE 512`; `PMD_SHIFT 21`, `PUD_SHIFT 30`
  (so one PMD entry spans 2 MiB and one PUD entry 1 GiB).
- Derivation the page may do: 512 entries × 8 bytes = one 4 KiB page per table; 4 levels × 9 bits + 12 offset bits
  = 48-bit virtual addresses.
- Sources: https://github.com/torvalds/linux/blob/master/arch/x86/Kconfig ;
  https://github.com/torvalds/linux/blob/master/arch/x86/include/asm/pgtable_64_types.h

**B2. 4-level and 5-level paging limits** [V]
- "Original x86-64 was limited by 4-level paging to 256 TiB of virtual address space and 64 TiB of physical address
  space." 5-level paging "bumps the limits to 128 PiB of virtual address space and 4 PiB of physical address space."
  "On x86, 5-level paging enables 56-bit userspace virtual address space."
- x86-64 mm layout (4-level): user space `0000000000000000`–`00007fffffffefff`, "~128 TB", "different per mm".
- Sources: https://docs.kernel.org/arch/x86/x86_64/5level-paging.html ; https://docs.kernel.org/arch/x86/x86_64/mm.html

**B3. Huge pages** [V]
- Kernel docs, page tables: huge pages "usually span from 2MB to 1GB. They are respectively mapped by the PMD and PUD
  page entries", with benefits "like reduced TLB pressure, reduced page table overhead".
- Transparent huge pages doc: on x86 "the huge page size is 2M"; a single TLB entry maps "a much larger amount of
  virtual memory", reducing TLB misses, and THP needs "a single page fault for each 2M virtual region touched".
- Sources: https://docs.kernel.org/mm/page_tables.html ; https://docs.kernel.org/admin-guide/mm/transhuge.html

**B4. Typical TLB size and ASIDs (textbook)** [V] (as OSTEP states it; generic, not a specific CPU)
- OSTEP ch. 19: "a typical TLB might have 32, 64, or 128 entries and be what is called fully associative." ASIDs:
  "some hardware systems provide an address space identifier (ASID) field in the TLB ... (e.g., 8 bits for the ASID
  versus 32 bits for a PID)". x86 is the example of a hardware-managed TLB; MIPS and SPARC of software-managed.
- Use: "a TLB of a few dozen to a hundred-odd entries" and the ASID idea. Do not quote a specific CPU's TLB size.
- Source: OSTEP ch. 19 "Paging: Faster Translations (TLBs)", https://pages.cs.wisc.edu/~remzi/OSTEP/vm-tlbs.pdf

**B5. Flat page table size for a 32-bit address space (textbook example)** [V]
- OSTEP ch. 20 assumes "a 32-bit address space (2^32 bytes), with 4KB (2^12 byte) pages and a 4-byte page-table
  entry" and arrives at 4 MB per page table (a million entries). The page recomputes it.
- Source: OSTEP ch. 20 "Paging: Smaller Tables", https://pages.cs.wisc.edu/~remzi/OSTEP/vm-smalltables.pdf

**B6. Single-page TLB invalidation on x86** [V]
- Kernel docs x86/tlb: the kernel can "Use the invlpg instruction to invalidate a single page" or do a full flush;
  "the larger the TLB, the more collateral damage we do with a full flush"; the tunable
  `/sys/kernel/debug/x86/tlb_single_page_flush_ceiling` sets the trade-off.
- Source: https://docs.kernel.org/arch/x86/tlb.html

## C. Demand paging and replacement (lesson 06)

**C1. The AMAT worked example** [V]
- OSTEP ch. 22: AMAT = T_M + (P_Miss · T_D). "Assuming the cost of accessing memory (T_M) is around 100 nanoseconds,
  and the cost of accessing disk (T_D) is about 10 milliseconds, we have the following AMAT: 100ns + 0.1 · 10ms, which
  is 100ns + 1ms, or 1.0001 ms, or about 1 millisecond. If our hit rate had instead been 99.9% (P_Miss = 0.001), the
  result is quite different: AMAT is 10.1 microseconds, or roughly 100 times faster."
- Use: the 100 ns / 10 ms assumptions are OSTEP's illustrative values; say "a textbook assumption".
- Source: OSTEP ch. 22 "Beyond Physical Memory: Policies", https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf

**C2. Belady's optimal policy (MIN), 1966** [~] (OSTEP's account and citation; original not read)
- OSTEP ch. 22: "such an optimal policy was developed by Belady many years ago [B66] (he originally called it MIN)
  ... replaces the page that will be accessed furthest in the future". [B66] L. A. Belady, "A Study of Replacement
  Algorithms for Virtual-Storage Computer", IBM Systems Journal 5(2): 78–101, 1966.
- Use: "Belady (1966) showed ...", name MIN; cite the IBM Systems Journal paper by title.

**C3. Belady's anomaly, 1969** [~] (OSTEP's account and citation)
- OSTEP ch. 22: "Belady (of the optimal policy) and colleagues found an interesting reference stream ... 1, 2, 3, 4,
  1, 2, 5, 1, 2, 3, 4, 5. The replacement policy they were studying was FIFO ... moving from a cache size of 3 to 4
  pages ... with FIFO, it gets worse!" LRU has "a stack property" and cannot show the anomaly.
  [BNS69] L. A. Belady, R. A. Nelson, G. S. Shedler, "An Anomaly in Space-time Characteristics of Certain Programs
  Running in a Paging Machine", Communications of the ACM 12(6), June 1969.
- The fault counts (9 with 3 frames, 10 with 4) are computed by `checks/06.js`, not quoted.

**C4. The clock algorithm** [~]
- OSTEP ch. 22 calls F. J. Corbató's "A Paging Experiment with the Multics System" (MIT Press festschrift, 1969)
  "The original (and hard to find!) reference to the clock algorithm, though not the first usage of a use bit."
- Use: "the clock algorithm, which OSTEP traces to Corbató's 1969 Multics paging experiment"; no stronger claim.

**C5. Thrashing, working sets, admission control and the OOM killer** [V] (as OSTEP states)
- OSTEP ch. 22: when demands exceed memory "the system will constantly be paging, a condition sometimes referred to as
  thrashing [D70]"; earlier systems could "decide not to run a subset of processes, with the hope that the reduced
  set of processes' working sets (the pages that they are using actively) fit in memory"; "This approach, generally
  known as admission control"; "some versions of Linux run an out-of-memory killer when memory is oversubscribed;
  this daemon chooses a memory-intensive process and kills it". [D70] P. J. Denning, "Virtual Memory", Computing
  Surveys 2(3), September 1970.
- Use: Denning's 1970 survey as the source of the term per OSTEP; do not claim Denning invented the working set in a
  specific year unless an addendum verifies it.

**C6. Linux multi-gen LRU** [V]
- Kernel docs: "The multi-gen LRU is an alternative LRU implementation that optimizes page reclaim and improves
  performance under memory pressure." Enabled with `CONFIG_LRU_GEN=y`, runtime switch `/sys/kernel/mm/lru_gen/enabled`.
- The doc does not give the version that introduced it: do not state one.
- Source: https://docs.kernel.org/admin-guide/mm/multigen_lru.html

**C7. vm.swappiness range** [V]
- "This control is used to define the rough relative IO cost of swapping and filesystem paging, as a value between
  0 and 200. At 100, the VM assumes equal IO cost".
- Source: https://docs.kernel.org/admin-guide/sysctl/vm.html

**C8. Page fault outcomes in Linux** [V]
- Kernel docs: if a user-space access is not permitted "the kernel sends a Segmentation Fault (SIGSEGV) signal to the
  current thread"; otherwise all architectures reach `handle_mm_fault()`, which may "request to load data from
  persistent storage or from other devices, and updates the MMU and its caches".
- Source: https://docs.kernel.org/mm/page_tables.html

## D. Scheduling (lesson 07, 16)

**D1. MLFQ origin and rules** [~] (OSTEP's account)
- OSTEP ch. 8: MLFQ "was first described by Corbato et al. in 1962 in a system known as the Compatible Time-Sharing
  System (CTSS), and this work, along with later work on Multics, led the ACM to award Corbato its highest honor, the
  Turing Award." Rules 1–5 as OSTEP states them (priority, RR within a level, new jobs at the top, demotion once the
  allotment at a level is used, periodic boost).
- Source: OSTEP ch. 8 "Scheduling: The Multi-Level Feedback Queue", https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched-mlfq.pdf

**D2. Lottery and stride scheduling** [~]
- OSTEP ch. 9 cites C. A. Waldspurger and W. E. Weihl, "Lottery Scheduling: Flexible Proportional-Share Resource
  Management", OSDI 1994, and Waldspurger's 1995 thesis "Lottery and Stride Scheduling".
- Source: OSTEP ch. 9, https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched-lottery.pdf

**D3. CFS** [V]
- "CFS stands for 'Completely Fair Scheduler,' and is the 'desktop' process scheduler implemented by Ingo Molnar and
  merged in Linux 2.6.23." "CFS basically models an 'ideal, precise multi-tasking CPU' on real hardware." Virtual
  runtime: "its actual runtime normalized to the total number of running tasks."
- Source: https://docs.kernel.org/scheduler/sched-design-CFS.html

**D4. EEVDF replaces CFS** [V]
- "The 'Earliest Eligible Virtual Deadline First' (EEVDF) was first introduced in a scientific publication in 1995.
  The Linux kernel began transitioning to EEVDF in version 6.6 (as a new option in 2024), moving away from the
  earlier Completely Fair Scheduler (CFS) in favor of a version of EEVDF proposed by Peter Zijlstra in 2023."
  EEVDF tracks a "lag" per task and picks, among tasks with lag ≥ 0, the earliest virtual deadline.
- Note the doc's own wording ("version 6.6 (as a new option in 2024)"); quote it rather than paraphrasing a date.
- Source: https://docs.kernel.org/scheduler/sched-eevdf.html

**D5. CPU affinity** [V]
- sched_setaffinity(2): "A thread's CPU affinity mask determines the set of CPUs on which it is eligible to run."
- Source: https://man7.org/linux/man-pages/man2/sched_setaffinity.2.html

## E. Threads, locks, waiting, deadlock (lessons 08–10)

**E1. Futexes** [V]
- futex(7): 'The Linux kernel provides futexes ("Fast user-space mutexes") as a building block for fast user-space
  locking and semaphores.' futex(2): "In the uncontended case, a thread can access or modify the lock state with
  atomic instructions ... (Such instructions are performed entirely in user mode, and the kernel maintains no
  information about the lock state.)"; FUTEX_WAIT is an "atomic compare-and-block operation". History: "Linux 2.6.0.
  Initial futex support was merged in Linux 2.5.7".
- Sources: https://man7.org/linux/man-pages/man7/futex.7.html ; https://man7.org/linux/man-pages/man2/futex.2.html

**E2. Peterson's algorithm and hardware primitives** [~]
- OSTEP ch. 28 cites G. L. Peterson, "Myths About the Mutual Exclusion Problem", Information Processing Letters 12(3),
  1981, and discusses test-and-set, compare-and-swap, load-linked/store-conditional and fetch-and-add (ticket lock).
- Use: name the 1981 paper; mechanisms are textbook.
- Source: OSTEP ch. 28 "Locks", https://pages.cs.wisc.edu/~remzi/OSTEP/threads-locks.pdf

**E3. Monitors and Mesa semantics** [~]
- OSTEP ch. 30 cites C. A. R. Hoare, "Monitors: An Operating System Structuring Concept", CACM 1974, and B. W. Lampson
  and D. R. Redell, "Experience with Processes and Monitors in Mesa", CACM 1980, for the signal-is-a-hint ("Mesa")
  semantics that require rechecking the condition in a while loop.
- Source: OSTEP ch. 30 "Condition Variables", https://pages.cs.wisc.edu/~remzi/OSTEP/threads-cv.pdf

**E4. Semaphores** [~]
- OSTEP ch. 31 credits Dijkstra and cites "Cooperating sequential processes" (1968) and "The Structure of the THE
  Multiprogramming System" (CACM 1968).
- Source: OSTEP ch. 31 "Semaphores", https://pages.cs.wisc.edu/~remzi/OSTEP/threads-sema.pdf

**E5. Four conditions for deadlock (Coffman et al., 1971)** [~]
- OSTEP ch. 32: "Four conditions need to hold for a deadlock to occur [C+71]": mutual exclusion, hold-and-wait, no
  preemption, circular wait. [C+71] E. G. Coffman, M. J. Elphick, A. Shoshani, "System Deadlocks", ACM Computing
  Surveys 3(2), 1971.
- Source: OSTEP ch. 32 "Common Concurrency Problems", https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf

**E6. A study of real concurrency bugs (Lu et al., 2008)** [V] (as OSTEP tabulates it)
- OSTEP ch. 32, Figure 32.1, from Lu et al. [L+08] "Learning from Mistakes — A Comprehensive Study on Real World
  Concurrency Bug Characteristics" (ASPLOS 2008): MySQL 14 non-deadlock / 9 deadlock, Apache 13 / 4, Mozilla 41 / 16,
  OpenOffice 6 / 2; total 74 / 31 (105 bugs). "A large fraction (97%) of non-deadlock bugs studied by Lu et al. are
  either atomicity or order violations."
- Source: OSTEP ch. 32, threads-bugs.pdf

**E7. Mars Pathfinder priority inversion (1997)** [V] (as recounted; the account is an email, not a paper)
- Mike Jones's account (Dec 5, 1997) of Glenn Reeves's explanation: VxWorks; "the spacecraft began experiencing total
  system resets, each resulting in losses of data"; "a classic case of priority inversion": a low-priority
  meteorological task held a mutex needed by the high-priority information-bus task while medium-priority tasks ran;
  a watchdog reset the system. The fix: priority inheritance had been off for that mutex; engineers uploaded a short
  C program that turned it on.
- Use only with attribution ("as the JPL team's lead explained it in a widely circulated account"); keep to these
  facts.
- Source: https://www.cs.cmu.edu/afs/cs/user/raj/www/mars.html (OSTEP ch. 28 also cites Reeves, "What Really Happened
  on Mars?").

**E8. x86 cache line size in Linux's build configuration** [V]
- `arch/x86/Kconfig.cpu`: `config X86_L1_CACHE_SHIFT` ... `default "6" if ... X86_64` (64-byte lines).
- Source: https://github.com/torvalds/linux/blob/master/arch/x86/Kconfig.cpu

## F. Devices (lesson 11)

**F1. Receive livelock** [~]
- OSTEP ch. 36: a flood of interrupts can "lead it to livelock [MR96]; in such cases, polling provides more control
  to the system"; "it is possible for the OS to livelock, that is, find itself only processing interrupts and never
  allowing a user-level process to run". [MR96] J. Mogul and K. K. Ramakrishnan, "Eliminating Receive Livelock in an
  Interrupt-driven Kernel", USENIX 1996.
- Source: OSTEP ch. 36 "I/O Devices", https://pages.cs.wisc.edu/~remzi/OSTEP/file-devices.pdf

**F2. NAPI: Linux networking mixes interrupts and polling** [V]
- "NAPI is the event handling mechanism used by the Linux networking stack." "In basic operation the device notifies
  the host about new events via an interrupt. The host then schedules a NAPI instance to process the events. The
  device may also be polled for events via NAPI without receiving interrupts first (busy polling)." The poll method
  takes a "budget" limiting how many packets it processes per call.
- Source: https://docs.kernel.org/networking/napi.html

**F3. io_uring: shared submission and completion rings** [V]
- io_uring(7): set up "shared buffers ... the submission queue (SQ) and the completion queue (CQ)"; the program places
  submission queue entries (SQEs) and the kernel places completion queue events (CQEs).
- The introduction version was not found in the pages read: do not state one.
- Source: https://man7.org/linux/man-pages/man7/io_uring.7.html

**F4. Hard disk drive figures (textbook table from vendor datasheets)** [V]
- OSTEP ch. 37, Figure 37.5: Cheetah 15K.5: 300 GB, 15,000 RPM, average seek 4 ms, max transfer 125 MB/s;
  Barracuda: 1 TB, 7,200 RPM, average seek 9 ms, max transfer 105 MB/s. Random 4 KB reads: Cheetah T_I/O ≈ 6 ms
  (seek 4 ms + rotation 2 ms + transfer 30 µs), R_I/O ≈ 0.66 MB/s; Barracuda T_I/O ≈ 13.2 ms, 0.31 MB/s. Sequential:
  125 MB/s and 105 MB/s.
- Use: as "two drives OSTEP analyses"; these are 2009-era datasheets (Seagate), say so.
- Source: OSTEP ch. 37 "Hard Disk Drives", https://pages.cs.wisc.edu/~remzi/OSTEP/file-disks.pdf

**F5. Raw flash latencies (textbook table)** [V]
- OSTEP ch. 44, Figure 44.2: read 25 µs (SLC), 50 µs (MLC), ~75 µs (TLC); program 200–300 / 600–900 / ~900–1350 µs;
  erase 1500–2000 / ~3000 / ~4500 µs. "read latencies are quite good, taking just 10s of microseconds".
- Use: raw chip figures, not a whole SSD's latency. OSTEP says they come from "the popular press".
- Source: OSTEP ch. 44 "Flash-based SSDs", https://pages.cs.wisc.edu/~remzi/OSTEP/file-ssd.pdf

## G. Files, the page cache, crashes (lessons 12–14)

**G1. The Unix i-number and i-node (1974)** [V]
- Ritchie and Thompson: "a directory entry contains only a name for the associated file and a pointer to the file
  itself. This pointer is an integer called the i-number (for index number) of the file." The i-node holds the owner,
  protection bits, "The physical disk or tape addresses for the file contents", and the size. Links: "Making a link to
  an existing file involves creating a directory entry with the new name, copying the i-number from the original file
  entry, and incrementing the link-count field of the i-node."
- Source: D. M. Ritchie and K. Thompson, "The UNIX Time-Sharing System", CACM 17(7), 1974; text read at
  https://dsf.berkeley.edu/cs262/unix.pdf

**G2. ext2/ext4 block map (the indirect-pointer tree)** [V]
- Kernel docs ext4 "Direct/Indirect Block Addressing": i_block offsets 0–11 "Direct map to file blocks 0 to 11";
  12 single indirect "(file blocks 12 to ($block_size / 4) + 11, or 12 to 1035 if 4KiB blocks)"; 13 double indirect
  "1036 to 1049611 if 4KiB blocks"; 14 triple indirect "1049612 to 1074791436 if 4KiB blocks".
- Use: this is the classic block map (ext4 by default uses extents instead; do not quote ext4's maximum file size).
- Source: https://docs.kernel.org/filesystems/ext4/blockmap.html

**G3. Dirty page writeback defaults** [V]
- `mm/page-writeback.c`: `dirty_writeback_interval = 5 * 100; /* centiseconds */` and
  `dirty_expire_interval = 30 * 100; /* centiseconds */` (flusher wakes every 5 s; data dirty for 30 s is eligible).
- sysctl docs: dirty_expire_centisecs "define[s] when dirty data is old enough to be eligible for writeout by the
  kernel flusher threads"; dirty_writeback_centisecs: "The kernel flusher threads will periodically wake up and write
  old data out to disk."
- Sources: https://github.com/torvalds/linux/blob/master/mm/page-writeback.c ; https://docs.kernel.org/admin-guide/sysctl/vm.html

**G4. fsync semantics** [V]
- fsync(2): "transfers ('flushes') all modified in-core data of (i.e., modified buffer cache pages for) the file ...
  to the disk device ... so that all changed information can be retrieved even if the system crashes or is rebooted.
  This includes writing through or flushing a disk cache if present. The call blocks until the device reports that
  the transfer has completed." "Calling fsync() does not necessarily ensure that the entry in the directory containing
  the file has also reached disk. For that an explicit fsync() on a file descriptor for the directory is also needed."
- Source: https://man7.org/linux/man-pages/man2/fsync.2.html

**G5. ext4 journaling modes** [V]
- ext4 admin guide (options marked (*) are defaults): `data=journal` "All data are committed into the journal prior
  to being written into the main file system" (the doc adds: "This feature is deprecated and support will be removed
  in January 2028"); `data=ordered (*)` "All data are forced directly out to the main file system prior to its
  metadata being committed to the journal"; `data=writeback` "Data ordering is not preserved, data may be written into
  the main file system after its metadata has been committed to the journal" and "can potentially leave stale data
  exposed in recently written files in case of an unclean shutdown". `commit=nrsec (*)` "The default value is 5
  seconds."
- Source: https://docs.kernel.org/admin-guide/ext4.html

**G6. PostgreSQL "fsyncgate" (2018)** [V]
- PostgreSQL wiki "Fsync Errors": on Linux before 4.13 "buffers are marked clean after errors, so retrying fsync() can
  falsely report success", so data can be silently lost; PostgreSQL 12 "will now PANIC on fsync() failure", back-
  patched to 11, 10, 9.6, 9.5 and 9.4. The page calls the episode "fsyncgate 2018".
- Source: https://wiki.postgresql.org/wiki/Fsync_Errors

**G7. Applications get crash consistency wrong (Pillai et al., OSDI 2014)** [V]
- "All File Systems Are Not Created Equal: On the Complexity of Crafting Crash-Consistent Applications" (Pillai,
  Chidambaram, Alagappan, Al-Kiswany, A. Arpaci-Dusseau, R. Arpaci-Dusseau): they "analyze eleven widely-used systems"
  and "find a total of 60 vulnerabilities, many of which lead to severe consequences."
- Source: https://www.usenix.org/conference/osdi14/technical-sessions/presentation/pillai

**G8. rename is atomic** [V]
- rename(2): "If newpath already exists, it will be atomically replaced, so that there is no point at which another
  process attempting to access newpath will find it missing."
- Source: https://man7.org/linux/man-pages/man2/rename.2.html

**G9. mmap** [V]
- mmap(2): "mmap() creates a new mapping in the virtual address space of the calling process." MAP_SHARED: "Updates
  to the mapping are visible to other processes mapping the same region, and (in the case of file-backed mappings)
  are carried through to the underlying file." MAP_PRIVATE: "Create a private copy-on-write mapping."
- Source: https://man7.org/linux/man-pages/man2/mmap.2.html

## H. Processes that cooperate (lesson 15)

**H1. fork is copy-on-write on Linux** [V]
- fork(2): "Under Linux, fork() is implemented using copy-on-write pages, so the only penalty that it incurs is the
  time and memory required to duplicate the parent's page tables, and to create a unique task structure for the
  child." History: "4.3BSD, SVr4, POSIX.1-1988."
- Source: https://man7.org/linux/man-pages/man2/fork.2.html

**H2. Pipes: capacity and atomic writes** [V]
- pipe(7): "Since Linux 2.6.11, the pipe capacity is 16 pages (i.e., 65,536 bytes in a system with a page size of 4096
  bytes)." "POSIX.1 says that writes of less than PIPE_BUF bytes must be atomic"; "POSIX.1 requires PIPE_BUF to be at
  least 512 bytes. (On Linux, PIPE_BUF is 4096 bytes.)"
- Source: https://man7.org/linux/man-pages/man7/pipe.7.html

**H3. Pipes in the 1974 Unix paper** [V]
- "filep = pipe( )" returns a file descriptor for "an interprocess channel called a pipe. This channel, like other
  open files, is passed from parent to child process in the image by the fork call. A read using a pipe file
  descriptor waits until another process writes using the file descriptor for the same pipe." Fork appears as
  "processid = fork (label)".
- Source: Ritchie and Thompson 1974 (G1), §5.

**H4. execve** [V]
- execve(2): "execve() executes the program referred to by path. This causes the program that is currently being run
  by the calling process to be replaced with a new program, with newly initialized stack, heap, and (initialized and
  uninitialized) data segments." "By default, file descriptors remain open across an execve(). File descriptors that
  are marked close-on-exec are closed".
- Source: https://man7.org/linux/man-pages/man2/execve.2.html

## I. Virtual machines and containers (lesson 17)

**I1. Virtualizability: sensitive vs privileged instructions; x86 fell short** [V]
- Robin and Irvine (USENIX Security 2000) restate Goldberg's condition: "If all sensitive instructions of a processor
  are privileged, the processor is considered to be 'virtualizable:' then, when executed in user mode, all sensitive
  instructions will trap to the VMM." On the Pentium: "seventeen instructions violate Requirement 3 ... and make the
  Intel processor non-virtualizable."
- Popek and Goldberg's 1974 CACM paper "Formal Requirements for Virtualizable Third Generation Architectures" is the
  original statement [~]: its text was not reachable (ACM returned 403); name it only as the origin of the condition,
  as Robin and Irvine attribute it to Goldberg.
- Source: J. S. Robin and C. E. Irvine, "Analysis of the Intel Pentium's Ability to Support a Secure Virtual Machine
  Monitor", USENIX Security 2000, https://www.usenix.org/legacy/events/sec2000/full_papers/robin/robin.pdf

**I2. Binary translation vs hardware virtualization** [~]
- OSTEP's VMM appendix cites K. Adams and O. Agesen, "A Comparison of Software and Hardware Techniques for x86
  Virtualization", ASPLOS 2006, as "A terrific paper from two VMware engineers".
- Use: name the paper; do not quote its performance numbers unless an addendum reads them.
- Source: OSTEP appendix "Virtual Machine Monitors", https://pages.cs.wisc.edu/~remzi/OSTEP/vmm-intro.pdf

**I3. Nested paging: the two-dimensional walk** [V]
- Bhargava, Serebrin, Spadini, Manne (AMD), "Accelerating Two-Dimensional Page Walks for Virtualized Systems", ASPLOS
  2008: "If a guest page walk has n levels and a nested page walk has m levels, a 2D walk requires nm + n + m page
  entry references. For example, a 2D page walk with four-level guest paging and four-level nested paging has six times
  more page entry references than a four-level native page walk."
- Source: https://courses.physics.illinois.edu/ece598ms/fa2019/papers/paper223.pdf (course copy of the ASPLOS paper)

**I4. Linux namespaces** [V]
- namespaces(7) lists eight types: Cgroup (CLONE_NEWCGROUP), IPC (CLONE_NEWIPC), Network (CLONE_NEWNET), Mount
  (CLONE_NEWNS), PID (CLONE_NEWPID), Time (CLONE_NEWTIME), User (CLONE_NEWUSER), UTS (CLONE_NEWUTS). /proc/pid/ns/time
  appeared in Linux 5.6, /proc/pid/ns/cgroup in 4.6.
- Source: https://man7.org/linux/man-pages/man7/namespaces.7.html

**I5. cgroups v2** [V]
- The cgroup v2 admin guide describes cgroup as "a mechanism to organize processes hierarchically and distribute system
  resources along the hierarchy in a controlled and configurable manner."
- Source: https://docs.kernel.org/admin-guide/cgroup-v2.html

**I6. Firecracker microVMs (NSDI 2020)** [V]
- Agache et al. (AWS), "Firecracker: Lightweight Virtualization for Serverless Applications", NSDI 2020: "it offers
  memory overhead of less than 5MB per container, boots to application code in less than 125ms, and allows creation of
  up to 150 MicroVMs per second per host."
- Source: https://www.usenix.org/system/files/nsdi20-paper-agache.pdf

## Z. Do not claim

- Any modern system-call or context-switch latency in nanoseconds (only A3's 1996 numbers and "sub-microsecond").
- Any specific CPU's TLB entry count, page-walk-cache size or cache latency.
- The Linux version that introduced multi-gen LRU or io_uring (not found in the pages read).
- ext4's maximum file size (extents change it; G2 is only the classic block map).
- A modern SSD's end-to-end latency (F5 is raw flash chip latency).
- Any quote from Popek and Goldberg 1974 (not read).
- "Linux uses MLFQ" or "Windows uses X": no OS's scheduler policy beyond D3/D4.

## Addenda

Writers append verified items here under `### Addenda (writer NN)` with tag, URL and a short quote.

### Addenda (writer 04)

**AD-04-1. SIGSEGV's default action ends the process** [V]
- signal(7), "Signal dispositions": "Core   Default action is to terminate the process and dump core." Standard
  signals table: "SIGSEGV      P1990      Core    Invalid memory reference".
- Use (lesson 04 §5): the SIGSEGV the kernel sends on a disallowed access "by default ends the process".
- Source: https://man7.org/linux/man-pages/man7/signal.7.html (read 2026-12-08)

### Addenda (writer 08)

**AD-08-1. What POSIX threads share and what each has its own of** [V]
- pthreads(7): "A single process can contain multiple threads, all of which are executing the same program. These
  threads share the same global memory (data and heap segments), but each thread has its own stack (automatic
  variables)." The next paragraph: POSIX.1 also requires threads to share other attributes, among them the process ID
  and open file descriptors.
- Source: https://man7.org/linux/man-pages/man7/pthreads.7.html (read 2026-12-08)

**AD-08-2. Disabling interrupts fails on multiprocessors; load/store-only locks fail on modern hardware** [V] (OSTEP's statement)
- OSTEP ch. 28 §28.5: disabling interrupts "does not work on multiprocessors. If multiple threads are running on
  different CPUs, and each try to enter the same critical section, it does not matter whether interrupts are
  disabled". On Peterson-style algorithms: "algorithms like the ones above don't work on modern hardware (due to
  relaxed memory consistency models)".
- Source: OSTEP ch. 28 "Locks", https://pages.cs.wisc.edu/~remzi/OSTEP/threads-locks.pdf (read 2026-12-08)

### Addenda (writer 09)

**AD-09-1. Spinning on one CPU wastes a time slice; the ticket lock guarantees progress** [V] (OSTEP's statement)
- OSTEP ch. 28: with the holder preempted, each other thread "will spin for the duration of a time slice before giving
  up the CPU, a waste of CPU cycles"; "N − 1 time slices may be wasted". The ticket lock, "as introduced by
  Mellor-Crummey and Scott [MS91]", "ensures progress for all threads", whereas "a thread spinning on test-and-set
  (for example) could spin forever even as other threads acquire and release the lock."
- Use: name the ticket lock's origin only as OSTEP attributes it (Mellor-Crummey and Scott, 1991).
- Source: OSTEP ch. 28 "Locks", https://pages.cs.wisc.edu/~remzi/OSTEP/threads-locks.pdf (read 2026-12-08)

### Addenda (writer 10)

**AD-10-1. pthread_cond_wait releases the mutex and blocks atomically; wakeups may be spurious** [V]
- POSIX page pthread_cond_wait(3p): "These functions atomically release mutex and cause the calling thread to block on
  the condition variable cond"; "Spurious wakeups from the pthread_cond_timedwait() or pthread_cond_wait() functions
  may occur"; "It is thus recommended that a condition wait be enclosed in the equivalent of a ``while loop'' that
  checks the predicate."
- Source: https://man7.org/linux/man-pages/man3/pthread_cond_wait.3p.html (read 2026-12-08)

**AD-10-2. POSIX semaphores** [V]
- sem_overview(7): "A semaphore is an integer whose value is never allowed to fall below zero. Two operations can be
  performed on semaphores: increment the semaphore value by one (sem_post(3)); and decrement the semaphore value by
  one (sem_wait(3)). If the value of a semaphore is currently zero, then a sem_wait(3) operation will block until the
  value becomes greater than zero."
- Source: https://man7.org/linux/man-pages/man7/sem_overview.7.html (read 2026-12-08)

### Addenda (writer 11)

**AD-11-1. The canonical device, port I/O vs memory-mapped I/O, DMA** [V] (OSTEP's statement)
- OSTEP ch. 36 §36.3: the simplified device interface "is comprised of three registers: a status register ... a
  command register ... and a data register"; repeatedly reading the status register is "polling the device".
  §36.6: "on x86, the in and out instructions can be used to communicate with devices"; "Such instructions are usually
  privileged"; memory-mapped I/O: "the hardware makes device registers available as if they were memory locations";
  "both approaches are still in use today". §36.5: a DMA engine "can orchestrate transfers between devices and main
  memory without much CPU intervention"; the OS tells it "where the data lives in memory, how much data to copy, and
  which device to send it to"; "When the DMA is complete, the DMA controller raises an interrupt".
- Source: OSTEP ch. 36 "I/O Devices", https://pages.cs.wisc.edu/~remzi/OSTEP/file-devices.pdf (read 2026-12-08)

**AD-11-2. Poll fast devices, interrupt slow ones; two-phase hybrid; coalescing** [V] (OSTEP's statement)
- OSTEP ch. 36 §36.4: "if a device is fast, it may be best to poll; if it is slow, interrupts, which allow overlap, are
  best"; "a hybrid that polls for a little while and then, if the device is not yet finished, uses interrupts. This
  two-phased approach may achieve the best of both worlds." Coalescing: a device "first waits for a bit before
  delivering the interrupt"; "waiting too long will increase the latency of a request".
- Source: as AD-11-1.

**AD-11-3. Drivers are most of the kernel's code; the generic block layer** [~] (OSTEP's statement citing Chou et al.)
- OSTEP ch. 36 §36.7: "Studies of the Linux kernel reveal that over 70% of OS code is found in device drivers [C01]";
  [C01] Chou, Yang, Chelf, Hallem, Engler, "An Empirical Study of Operating System Errors", SOSP 2001, which per OSTEP
  shows "device drivers have something like seven times more bugs than mainline kernel code". A file system "simply
  issues block read and write requests to the generic block layer, which routes them to the appropriate device driver".
- Use: "OSTEP, citing a 2001 study of Linux, reports that over 70% of the code is drivers"; no newer percentage.
- Source: as AD-11-1.

### Addenda (writer 12)

**AD-12-1. open returns the lowest free descriptor and creates an open file description** [V]
- open(2): "The file descriptor returned by a successful call will be the lowest-numbered file descriptor not currently
  open for the process." "A call to open() creates a new open file description, an entry in the system-wide table of
  open files. The open file description records the file offset and the file status flags".
- Source: https://man7.org/linux/man-pages/man2/open.2.html (read 2026-12-08)

**AD-12-2. fork shares open file descriptions (and offsets)** [V]
- fork(2): "Each file descriptor in the child refers to the same open file description (see open(2)) as the
  corresponding file descriptor in the parent. This means that the two file descriptors share open file status flags,
  file offset".
- Source: https://man7.org/linux/man-pages/man2/fork.2.html (read 2026-12-08)

**AD-12-3. unlink removes a name; the file goes when the last link and last descriptor go** [V]
- unlink(2): "If that name was the last link to a file and no processes have the file open, the file is deleted";
  "If the name was the last link to a file but any processes still have the file open, the file will remain in
  existence until the last file descriptor referring to it is closed."
- Source: https://man7.org/linux/man-pages/man2/unlink.2.html (read 2026-12-08)

**AD-12-4. Path lookup costs two reads per directory level; root inode is well known (2 in most Unix FSs)** [V] (OSTEP)
- OSTEP ch. 40: "the root inode number must be 'well known' ... In most UNIX file systems, the root inode number is 2";
  "without caching, every file open would require at least two reads for every level in the directory hierarchy (one
  to read the inode of the directory in question, and at least one to read its data)"; "the amount of I/O generated by
  the open is proportional to the length of the pathname".
- Source: OSTEP ch. 40 "File System Implementation", https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf
  (read 2026-12-08)

### Addenda (writer 13)

**AD-13-1. The Linux page cache and reclaim** [V]
- Kernel docs, mm concepts: "Whenever a file is read, the data is put into the page cache to avoid expensive disk
  access on the subsequent reads. Similarly, when one writes to a file, the data is placed in the page cache and
  eventually gets into the backing storage device. The written pages are marked as dirty". "The most notable
  categories of the reclaimable pages are page cache and anonymous memory."
- Source: https://docs.kernel.org/admin-guide/mm/concepts.html (read 2026-12-08)

**AD-13-2. Unified page cache; writes buffered 5–30 s** [V] (OSTEP's statement)
- OSTEP ch. 40 §40.7: early systems used a fixed cache "roughly 10% of total memory"; "many modern operating systems
  integrate virtual memory pages and file system pages into a unified page cache"; "a cache does not serve as the same
  kind of filter on write traffic that it does for reads"; "most modern file systems buffer writes in memory for
  anywhere between five and thirty seconds"; databases "force writes to disk, by calling fsync(), by using direct I/O
  interfaces that work around the cache, or by using the raw disk interface".
- Source: OSTEP ch. 40, https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf (read 2026-12-08)

**AD-13-3 (reviewer). Write buffering: batch, schedule, avoid** [V] (OSTEP's statement)
- OSTEP ch. 40 §40.7: "by delaying writes, the file system can batch some updates into a smaller set of I/Os";
  "by buffering a number of writes in memory, the system can then schedule the subsequent I/Os"; "some writes are
  avoided altogether by delaying them; for example, if an application creates a file and then deletes it, delaying
  the writes to reflect the file creation to disk avoids them entirely."
- Source: OSTEP ch. 40, https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf (read 2026-12-08, reviewer)

### Addenda (writer 14)

**AD-14-1. fsck, write caches and barriers, the 512-byte atomic commit, ordered journaling** [V] (OSTEP's statement)
- OSTEP ch. 42: "fsck is a UNIX tool for finding such inconsistencies and repairing them"; it "can't fix all problems;
  consider ... the case above where the file system looks consistent but the inode points to garbage data"; on large
  volumes it "may take many minutes or hours". With a disk write cache "ordering between writes is not preserved";
  "explicit write barriers ... guarantees that all writes issued before the barrier will reach disk before any writes
  issued after the barrier". "the disk internally may perform scheduling and complete small pieces of the big write
  in any order". "the disk guarantees that any 512-byte write will either happen or not (and never be half-written);
  thus, to make sure the write of TxE is atomic, one should make it a single 512-byte block." Ordered (metadata)
  journaling: some file systems "(e.g., Linux ext3) write data blocks (of regular files) to the disk first, before
  related metadata is written to disk"; the replay of a garbage-holding transaction would "copy the contents of the
  garbage block".
- Source: OSTEP ch. 42 "Crash Consistency: FSCK and Journaling", https://pages.cs.wisc.edu/~remzi/OSTEP/file-journaling.pdf
  (read 2026-12-08)

### Addenda (writer 07)

**AD-07-1. OSTEP's scheduling worked examples (the numbers lesson 07 re-derives)** [V]
- OSTEP ch. 7: FIFO with A = 100, B = C = 10 gives "a painful 110 seconds", the "convoy effect [B+79]" (Blasgen, Gray,
  Mitoma, Price, "The Convoy Phenomenon", ACM Operating Systems Review 13:2, 1979); SJF cuts "average turnaround from
  110 seconds to 50"; with B and C arriving at 10, SJF gives 103.33; three 5-second jobs under RR with a 1-second slice:
  average response 1 vs 5 for SJF, and "A finishes at 13, B at 14, and C at 15, for an average of 14".
- Use: say the workloads are OSTEP's worked examples; the page's numbers come from the check.
- Source: OSTEP ch. 7 "Scheduling: Introduction", https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf (read 2026-12-08)

**AD-07-2. CFS runs the task with the smallest virtual runtime; EEVDF picks the earliest virtual deadline** [V]
- CFS doc: "it always tries to run the task with the smallest p->se.vruntime value (i.e., the task which executed least
  so far)"; "CFS maintains a time-ordered rbtree, where all runnable tasks are sorted by the p->se.vruntime key".
- EEVDF doc: a "lag" value "can be used to determine whether a task has received its fair share of CPU time"; "EEVDF
  picks tasks with lag greater or equal to zero and calculates a virtual deadline (VD) for each, selecting the task with
  the earliest VD to execute next."
- Sources: https://docs.kernel.org/scheduler/sched-design-CFS.html ; https://docs.kernel.org/scheduler/sched-eevdf.html
  (read 2026-12-08)

**AD-11-4. io_uring: one io_uring_enter for one or more SQEs, or none with SQ polling; DMA buffers are pinned** [V]
- io_uring(7): "Once you place one or more SQEs on to the SQ, you need to let the kernel know that you've done so. You
  can do this by calling the io_uring_enter(2) system call." "With SQ Polling, io_uring starts a kernel thread that
  polls the submission queue ... there is no need for you to call io_uring_enter(2), letting you avoid the overhead of
  system calls." Source: https://man7.org/linux/man-pages/man7/io_uring.7.html (read 2026-12-08)
- Kernel docs, mm concepts: "the pages holding internal kernel data and used as DMA buffers cannot be repurposed, and
  they remain pinned until freed by their user." Source: https://docs.kernel.org/admin-guide/mm/concepts.html

**AD-12-5. Descriptors 0, 1, 2 and the open file table** [V] (OSTEP's statement)
- OSTEP ch. 39: "each running process already has three files open, standard input ... standard output ... and
  standard error ... These are represented by file descriptors 0, 1, and 2, respectively. Thus, when you first open
  another file ... it will almost certainly be file descriptor 3." "Each process maintains an array of file
  descriptors, each of which refers to an entry in the system-wide open file table. Each entry in this table tracks
  which underlying file the descriptor refers to, the current offset, and other relevant details".
- Source: OSTEP ch. 39 "Interlude: Files and Directories", https://pages.cs.wisc.edu/~remzi/OSTEP/file-intro.pdf
  (read 2026-12-08)

### Addenda (writer 08, continued)

**AD-08-3. Interrupt disabling: origin and the kernel's remaining use** [V] (OSTEP's statement)
- OSTEP ch. 28 §28.5: "One of the earliest solutions used to provide mutual exclusion was to disable interrupts for
  critical sections; this solution was invented for single-processor systems." "in some cases an operating system
  itself will use interrupt masking to guarantee atomicity when accessing its own data structures".
- Source: OSTEP ch. 28 "Locks", https://pages.cs.wisc.edu/~remzi/OSTEP/threads-locks.pdf (read 2026-12-08)

### Addenda (writer 09, continued)

**AD-09-2. futex_wait / futex_wake as OSTEP describes them; two-phase locks** [V] (OSTEP's statement)
- OSTEP ch. 28 §28.14: "The call to futex_wait(address, expected) puts the calling thread to sleep, assuming the value
  at the address address is equal to expected. If it is not equal, the call returns immediately. The call to the
  routine futex_wake(address) wakes one thread that is waiting on the queue." §28.16: "A two-phase lock realizes that
  spinning can be useful, particularly if the lock is about to be released. So in the first phase, the lock spins for
  a while ... if the lock is not acquired during the first spin phase, a second phase is entered, where the caller is
  put to sleep".
- Source: OSTEP ch. 28 "Locks", https://pages.cs.wisc.edu/~remzi/OSTEP/threads-locks.pdf (read 2026-12-08)

### Addenda (writer 10, continued)

**AD-10-3. Mesa vs Hoare semantics** [V] (OSTEP's statement)
- OSTEP ch. 30: signalling only wakes a thread, "but there is no guarantee that when the woken thread runs, the state
  will still be as desired. This interpretation of what a signal means is often referred to as Mesa semantics, after
  the first research that built a condition variable in such a manner [LR80]; the contrast, referred to as Hoare
  semantics, is harder to build but provides a stronger guarantee that the woken thread will run immediately upon
  being woken [H74]. Virtually every system ever built employs Mesa semantics." "always use while loops."
- Source: OSTEP ch. 30 "Condition Variables", https://pages.cs.wisc.edu/~remzi/OSTEP/threads-cv.pdf (read 2026-12-08)

### Addenda (writer 15)

**AD-15-1. fork: return values and inherited descriptors share the open file description** [V]
- fork(2): "fork() creates a new process by duplicating the calling process." "The child process and the parent
  process run in separate memory spaces. At the time of fork() both memory spaces have the same content." Return
  value: "On success, the PID of the child process is returned in the parent, and 0 is returned in the child." "The
  child inherits copies of the parent's set of open file descriptors. Each file descriptor in the child refers to the
  same open file description (see open(2)) as the corresponding file descriptor in the parent. This means that the two
  file descriptors share open file status flags, file offset, and signal-driven I/O attributes".
- Source: https://man7.org/linux/man-pages/man2/fork.2.html (read 2026-12-08)

**AD-15-2. Zombies, wait, adoption by init** [V]
- wait(2): "The wait() system call suspends execution of the calling thread until one of its children terminates."
  "A child that terminates, but has not been waited for becomes a "zombie". The kernel maintains a minimal set of
  information about the zombie process (PID, termination status, resource usage information)". "If a parent process
  terminates, then its "zombie" children (if any) are adopted by init(1)" (or a subreaper), which waits on them.
- Source: https://man7.org/linux/man-pages/man2/wait.2.html (read 2026-12-08)

**AD-15-3. Pipe blocking, end-of-file and SIGPIPE** [V]
- pipe(7): pipes "provide a unidirectional interprocess communication channel. A pipe has a read end and a write end."
  "If a process attempts to read from an empty pipe, then read(2) will block until data is available. If a process
  attempts to write to a full pipe (see below), then write(2) blocks until sufficient data has been read from the
  pipe". "If all file descriptors referring to the write end of a pipe have been closed, then an attempt to read(2)
  from the pipe will see end-of-file". "If all file descriptors referring to the read end of a pipe have been closed,
  then a write(2) will cause a SIGPIPE signal to be generated for the calling process."
- Source: https://man7.org/linux/man-pages/man7/pipe.7.html (read 2026-12-08)

**AD-15-4. dup2 and the standard descriptors 0, 1, 2** [V]
- dup(2): dup2 "performs the same task as dup(), but instead of using the lowest-numbered unused file descriptor, it
  uses the file descriptor number specified in newfd"; "If the file descriptor newfd was previously open, it is closed
  before being reused; the close is performed silently".
- stdin(3): "On program startup, the integer file descriptors associated with the streams stdin, stdout, and stderr
  are 0, 1, and 2, respectively." They "might instead refer to files or other devices, depending on what the parent
  process chose to set up".
- Sources: https://man7.org/linux/man-pages/man2/dup.2.html ; https://man7.org/linux/man-pages/man3/stdin.3.html
  (read 2026-12-08)

**AD-15-5. posix_spawn, and the clone flags glibc uses for it** [V]
- posix_spawn(3): "These functions were specified by POSIX to provide a standardized method of creating new processes
  on machines that lack the capability to support the fork(2) system call." They "provide only a subset of the
  functionality that can be achieved by using the system calls." "Since glibc 2.24, the posix_spawn() function
  commences by calling clone(2) with CLONE_VM and CLONE_VFORK flags."
- clone(2): "If CLONE_VM is set, the calling process and the child process run in the same memory space." "If
  CLONE_VFORK is set, the execution of the calling process is suspended until the child releases its virtual memory
  resources via a call to execve(2) or _exit(2)".
- Sources: https://man7.org/linux/man-pages/man3/posix_spawn.3.html ; https://man7.org/linux/man-pages/man2/clone.2.html
  (read 2026-12-08)

### Addenda (writer 16)

**AD-16-1. Per-CPU variables avoid cache-line bouncing; Linux uses them for counters** [V]
- this_cpu_ops: "Per cpu variables are used for performance reasons. Bouncing cache lines can be avoided if multiple
  processors concurrently go through the same code paths. Since each processor has its own per cpu variables no
  concurrent cache line updates take place." "The main use of the this_cpu operations has been to optimize counter
  operations." "The price that has to be paid for this optimization is the need to add up the per cpu counters".
- Source: https://docs.kernel.org/core-api/this_cpu_ops.html (read 2026-12-08)

**AD-16-2. TLB flushes on multiprocessors; x86 remote flushes by IPI or hardware assist** [V]
- cachetlb: the SMP versions extend each interface "such that the side effect for a particular interface occurs on all
  processors in the system"; a flush may be skipped "if it can be proven that a user address space has never executed
  on a cpu". flush_tlb_mm "is used to handle whole address space page table operations such as what happens during
  fork, and exec." flush_tlb_page "is used primarily during fault processing."
- arch/x86/mm/tlb.c (native_flush_tlb_multi): traces TLB_REMOTE_SEND_IPI; "If no page tables were freed, we can skip
  sending IPIs to CPUs in lazy TLB mode. They will flush the CPU themselves at the next context switch." Elsewhere:
  "hardware-assisted TLB shootdown on remote CPUs, like AMD INVLPGB or Intel RAR" and "Fall back to the IPI-based
  invalidation."
- Sources: https://docs.kernel.org/core-api/cachetlb.html ; https://github.com/torvalds/linux/blob/master/arch/x86/mm/tlb.c
  (master, read 2026-12-08)

**AD-16-3. Linux balances load between per-CPU run queues periodically** [V]
- Scheduler domains doc: balancing finds "the busiest runqueue of all the CPUs' runqueues in that group";
  "sched_balance_trigger() is run periodically on each CPU through sched_tick()"; "Balancing within a sched domain
  occurs between groups."
- Use: "Linux keeps a run queue per CPU and balances between them periodically", quoting the doc. No claim about the
  balancing algorithm's details.
- Source: https://docs.kernel.org/scheduler/sched-domains.html (read 2026-12-08)

**AD-16-4. Amdahl, 1967** [V] (for the argument) / [~] (for the formula's name)
- G. M. Amdahl, "Validity of the Single Processor Approach to Achieving Large Scale Computing Capabilities", AFIPS
  Conference Proceedings vol. 30, 1967, pp. 483–485: the sequential housekeeping overhead "appears to be sequential so
  that it is unlikely to be amenable to parallel processing techniques. Overhead alone would then place an upper limit
  on throughput of five to seven times the sequential processing rate". The 2007 reprint's editors' note: "This
  article was the first publication by Gene Amdahl on what became known as Amdahl's Law. Interestingly, it has no
  equations".
- Use: the formula 1/((1 − p) + p/n) is derived on the page; attribute only the argument and the name, and say the
  paper has no equations.
- Source: reprint in IEEE SSCS News, Summer 2007, https://www3.cs.stonybrook.edu/~rezaul/Spring-2012/CSE613/reading/Amdahl-1967.pdf
  (read 2026-12-08)

### Addenda (writer 17)

**AD-17-1. KVM is built on hardware virtualization extensions (Intel VT / VMX, AMD-V / SVM); I/O exits** [V]
- arch/x86/kvm/Kconfig: KVM: "Support hosting fully virtualized guest machines using hardware virtualization
  extensions." KVM_INTEL: "Provides support for KVM on processors equipped with Intel's VT extensions, a.k.a. Virtual
  Machine Extensions (VMX)." KVM_AMD: "Provides support for KVM on AMD processors equipped with the AMD-V (SVM)
  extensions."
- KVM API doc: KVM_RUN "is used to run a guest virtual cpu." "If exit_reason is KVM_EXIT_IO, then the vcpu has executed
  a port I/O instruction which could not be satisfied by kvm."
- Sources: https://github.com/torvalds/linux/blob/master/arch/x86/kvm/Kconfig (master, read 2026-12-08);
  https://docs.kernel.org/virt/kvm/api.html (Documentation/virt/kvm/api.rst)

**AD-17-2. What a namespace is; clone with CLONE_NEW*; PID 1 in a new PID namespace** [V]
- namespaces(7): "A namespace wraps a global system resource in an abstraction that makes it appear to the processes
  within the namespace that they have their own isolated instance of the global resource." clone(2): "If the flags
  argument of the call specifies one or more of the CLONE_NEW* flags listed above, then new namespaces are created for
  each flag, and the child process is made a member of those namespaces."
- pid_namespaces(7): "The first process created in a new namespace ... has the PID 1, and is the "init" process for the
  namespace"; "A process has one process ID in each of the layers of the PID namespace hierarchy in which is visible".
- Sources: https://man7.org/linux/man-pages/man7/namespaces.7.html ; https://man7.org/linux/man-pages/man7/pid_namespaces.7.html
  (read 2026-12-08)

**AD-17-3. cgroup v2 membership, cpu.max and memory.max** [V]
- cgroup-v2: "cgroups form a tree structure and every process in the system belongs to one and only one cgroup."
  cpu.max: "The maximum bandwidth limit. It's in the following format: $MAX $PERIOD which indicates that the group may
  consume up to $MAX in each $PERIOD duration." memory.max: "If a cgroup's memory usage reaches this limit and can't be
  reduced, the OOM killer is invoked in the cgroup."
- Source: https://docs.kernel.org/admin-guide/cgroup-v2.html (read 2026-12-08)

**AD-17-4. Firecracker: the isolation trade-off, what it leaves out, KVM** [V]
- Agache et al., NSDI 2020 (I6): "The traditional view is that there is a choice between virtualization with strong
  security and high overhead, and container technologies with weaker security and minimal overhead." Containers'
  "reliance on a single operating system kernel means that there is a fundamental tradeoff between security and code
  compatibility." "With Firecracker, we chose to keep KVM, but entirely replace QEMU to build a new Virtual Machine
  Monitor (VMM), device model, and API". "It does not offer a BIOS, cannot boot arbitrary kernels, does not emulate
  legacy devices nor PCI, and does not support VM migration." §2.1: "In Linux containers, untrusted code calls the host
  kernel directly, possibly with the kernel surface area restricted (such as with seccomp-bpf)." "In virtualization,
  untrusted code is generally allowed full access to a guest kernel, allowing all kernel features to be used, but
  explicitly treating the guest kernel as untrusted. Hardware virtualization and the VMM limit the guest kernel's
  access to the privileged domain and host kernel."
- Source: https://www.usenix.org/system/files/nsdi20-paper-agache.pdf (read 2026-12-08)

### Addenda (reviewer 02–05)

**AD-R04-1. SIGSEGV on a disallowed user access (kernel docs)** [V]
- Kernel docs, Page Tables: when a thread accesses memory outside its address space or writes to a read-only location
  from user space, "the kernel sends a Segmentation Fault (SIGSEGV) signal to the current thread."
- Use (lesson 04 §5, already on the page before review; this item backs the quote). Default action: AD-04-1.
- Source: https://docs.kernel.org/mm/page_tables.html (read 2026-12-08)

### Addenda (reviewer 17)

**AD-R17-1. Firecracker: context for the abstract's numbers, the container trade-off, VMM attack surface** [V]
- Agache et al., NSDI 2020 (I6), abstract: "With the provided minimal Linux guest kernel configuration, it offers memory
  overhead of less than 5MB per container, boots to application code in less than 125ms". §2: containers' "reliance on
  a single operating system kernel means that there is a fundamental tradeoff between security and code compatibility.
  Container implementors can choose to improve security by limiting syscalls, at the cost of breaking code which
  requires the restricted calls." §2.1: "hypervisors and virtual machine monitors (VMMs), and therefore the required
  trusted computing base (TCB), can be large and complex, with a significant attack surface."
- Source: https://www.usenix.org/system/files/nsdi20-paper-agache.pdf (text extracted and read 2026-12-08)

### Addenda (exemplar reviewer)

**AD-X06-1. Exact LRU is expensive; the looping-sequential worst case; scan resistance** [V] (OSTEP's statements)
- OSTEP ch. 22, §22.7–22.8 and summary: "as the number of pages in a system grows, scanning a huge array of times just
  to find the absolute least-recently-used page is prohibitively expensive. Imagine a modern machine with 4GB of memory,
  chopped into 4KB pages. This machine has 1 million pages". On the looping-sequential workload: "This workload, common
  in many applications (including important commercial applications such as databases [CD85]), represents a
  worst-case for both LRU and FIFO." Summary: "Modern systems add some tweaks to straightforward LRU approximations like
  clock; for example, scan resistance is an important part of many modern algorithms, such as ARC [MM03].
  Scan-resistant algorithms are usually LRU-like but also try to avoid the worst-case behavior of LRU, which we saw with
  the looping-sequential workload."
- Use (lesson 06 §3 and §4): exact LRU "prohibitively expensive" per OSTEP; the loop pattern as OSTEP's LRU/FIFO worst
  case, "common in many applications", databases among them; "modern systems" add scan resistance (no named kernel).
- Source: https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf (text extracted and read 2026-12-08)
