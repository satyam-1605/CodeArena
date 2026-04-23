/**
 * Seed script — inserts 10 DSA problems directly into MongoDB.
 * Run:  node seed/seedProblems.js
 *
 * This bypasses Judge0 validation and inserts directly.
 * Make sure the solutions are correct before seeding.
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Problem = require('../src/models/problem');
const User = require('../src/models/user');

async function main() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(process.env.DB_CONNECT_STRING);
  console.log('Connected.\n');

  // Find an admin user to set as problemCreator
  const admin = await User.findOne({ role: 'admin' });
  if (!admin) {
    console.error('No admin user found! Create an admin first.');
    process.exit(1);
  }
  console.log(`Using admin: ${admin.emailId}\n`);

  const problems = getProblemData(admin._id);

  for (const p of problems) {
    try {
      const existing = await Problem.findOne({ title: p.title });
      if (existing) {
        console.log(`  ⏭ Skipped (exists): ${p.title}`);
        continue;
      }
      await Problem.create(p);
      console.log(`  ✓ Created: ${p.title}`);
    } catch (err) {
      console.log(`  ✗ Failed: ${p.title} — ${err.message}`);
    }
  }

  console.log('\nDone!');
  await mongoose.disconnect();
  process.exit(0);
}

function getProblemData(creatorId) {
  return [

// ─────────────── 1. Two Sum ───────────────
{
  title: 'Two Sum',
  description: 'Given an array of integers nums and an integer target, return the indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nReturn the answer in ascending order.\n\nConstraints:\n- 2 <= nums.length <= 10^4\n- -10^9 <= nums[i] <= 10^9\n- Only one valid answer exists.',
  difficulty: 'easy',
  tags: 'array',
  visibleTestCases: [
    { input: '4\n2 7 11 15\n9', output: '0 1', explanation: 'nums[0] + nums[1] = 2 + 7 = 9' },
    { input: '3\n3 2 4\n6', output: '1 2', explanation: 'nums[1] + nums[2] = 2 + 4 = 6' }
  ],
  hiddenTestCases: [
    { input: '2\n3 3\n6', output: '0 1' },
    { input: '4\n1 5 3 7\n8', output: '1 2' },
    { input: '5\n-1 0 3 5 -4\n1', output: '0 4' }
  ],
  startCode: [
    { language: 'C++', initialCode: '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    // Read input and solve\n    return 0;\n}' },
    { language: 'C', initialCode: '#include <stdio.h>\n\nint main() {\n    // Read input and solve\n    return 0;\n}' },
    { language: 'Java', initialCode: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Read input and solve\n    }\n}' },
    { language: 'JavaScript', initialCode: 'const readline = require("readline");\nconst rl = readline.createInterface({ input: process.stdin });\nconst lines = [];\nrl.on("line", l => lines.push(l));\nrl.on("close", () => {\n    // Solve here\n});' },
    { language: 'Python', initialCode: '# Read input and solve\n' },
    { language: 'Go', initialCode: 'package main\n\nimport "fmt"\n\nfunc main() {\n    // Read input and solve\n}' },
    { language: 'Rust', initialCode: 'use std::io;\n\nfn main() {\n    // Read input and solve\n}' },
    { language: 'TypeScript', initialCode: 'const readline = require("readline");\nconst rl = readline.createInterface({ input: process.stdin });\nconst lines: string[] = [];\nrl.on("line", (l: string) => lines.push(l));\nrl.on("close", () => {\n    // Solve here\n});' }
  ],
  referenceSolution: [
    { language: 'C++', completeCode: '#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n    int n; cin>>n;\n    vector<int> a(n);\n    for(int i=0;i<n;i++) cin>>a[i];\n    int t; cin>>t;\n    unordered_map<int,int> m;\n    for(int i=0;i<n;i++){\n        if(m.count(t-a[i])){ cout<<m[t-a[i]]<<" "<<i<<endl; return 0; }\n        m[a[i]]=i;\n    }\n}' },
    { language: 'Java', completeCode: 'import java.util.*;\npublic class Main{\n    public static void main(String[] args){\n        Scanner sc=new Scanner(System.in);\n        int n=sc.nextInt();\n        int[] a=new int[n];\n        for(int i=0;i<n;i++) a[i]=sc.nextInt();\n        int t=sc.nextInt();\n        Map<Integer,Integer> m=new HashMap<>();\n        for(int i=0;i<n;i++){\n            if(m.containsKey(t-a[i])){ System.out.println(m.get(t-a[i])+" "+i); return; }\n            m.put(a[i],i);\n        }\n    }\n}' },
    { language: 'JavaScript', completeCode: 'const readline=require("readline");\nconst rl=readline.createInterface({input:process.stdin});\nconst lines=[];\nrl.on("line",l=>lines.push(l));\nrl.on("close",()=>{\n    const n=parseInt(lines[0]);\n    const a=lines[1].split(" ").map(Number);\n    const t=parseInt(lines[2]);\n    const m={};\n    for(let i=0;i<n;i++){\n        if(m[t-a[i]]!==undefined){console.log(m[t-a[i]]+" "+i);return;}\n        m[a[i]]=i;\n    }\n});' },
    { language: 'Python', completeCode: 'n=int(input())\na=list(map(int,input().split()))\nt=int(input())\nm={}\nfor i in range(n):\n    if t-a[i] in m:\n        print(m[t-a[i]],i)\n        break\n    m[a[i]]=i' }
  ],
  problemCreator: creatorId
},

// ─────────────── 2. Reverse Array ───────────────
{
  title: 'Reverse Array',
  description: 'Given an array of n integers, print the array in reverse order.\n\nInput: First line contains n. Second line contains n space-separated integers.\nOutput: Print the reversed array as space-separated integers.\n\nConstraints:\n- 1 <= n <= 10^5\n- -10^9 <= arr[i] <= 10^9',
  difficulty: 'easy',
  tags: 'array',
  visibleTestCases: [
    { input: '5\n1 2 3 4 5', output: '5 4 3 2 1', explanation: 'The array reversed.' },
    { input: '3\n10 20 30', output: '30 20 10', explanation: 'Simple reversal.' }
  ],
  hiddenTestCases: [
    { input: '1\n42', output: '42' },
    { input: '4\n-1 0 1 2', output: '2 1 0 -1' },
    { input: '6\n5 5 5 5 5 5', output: '5 5 5 5 5 5' }
  ],
  startCode: [
    { language: 'C++', initialCode: '#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n    \n    return 0;\n}' },
    { language: 'Java', initialCode: 'import java.util.*;\npublic class Main{\n    public static void main(String[] args){\n        \n    }\n}' },
    { language: 'JavaScript', initialCode: 'const readline=require("readline");\nconst rl=readline.createInterface({input:process.stdin});\nconst lines=[];\nrl.on("line",l=>lines.push(l));\nrl.on("close",()=>{\n    \n});' },
    { language: 'Python', initialCode: '# Solve here\n' }
  ],
  referenceSolution: [
    { language: 'C++', completeCode: '#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n    int n; cin>>n;\n    vector<int> a(n);\n    for(int i=0;i<n;i++) cin>>a[i];\n    for(int i=n-1;i>=0;i--){ if(i<n-1) cout<<" "; cout<<a[i]; }\n    cout<<endl;\n}' },
    { language: 'Java', completeCode: 'import java.util.*;\npublic class Main{\n    public static void main(String[] args){\n        Scanner sc=new Scanner(System.in);\n        int n=sc.nextInt();\n        int[] a=new int[n];\n        for(int i=0;i<n;i++) a[i]=sc.nextInt();\n        StringBuilder sb=new StringBuilder();\n        for(int i=n-1;i>=0;i--){ if(i<n-1) sb.append(" "); sb.append(a[i]); }\n        System.out.println(sb);\n    }\n}' },
    { language: 'JavaScript', completeCode: 'const readline=require("readline");\nconst rl=readline.createInterface({input:process.stdin});\nconst lines=[];\nrl.on("line",l=>lines.push(l));\nrl.on("close",()=>{\n    const a=lines[1].split(" ");\n    console.log(a.reverse().join(" "));\n});' },
    { language: 'Python', completeCode: 'n=int(input())\na=list(map(int,input().split()))\nprint(*a[::-1])' }
  ],
  problemCreator: creatorId
},

// ─────────────── 3. Maximum Subarray Sum ───────────────
{
  title: 'Maximum Subarray Sum',
  description: 'Given an integer array, find the contiguous subarray with the largest sum and return its sum.\n\nInput: First line contains n. Second line contains n space-separated integers.\nOutput: Print the maximum subarray sum.\n\nConstraints:\n- 1 <= n <= 10^5\n- -10^4 <= arr[i] <= 10^4',
  difficulty: 'medium',
  tags: 'array',
  visibleTestCases: [
    { input: '9\n-2 1 -3 4 -1 2 1 -5 4', output: '6', explanation: 'Subarray [4,-1,2,1] has the largest sum = 6.' },
    { input: '1\n-1', output: '-1', explanation: 'Only one element.' }
  ],
  hiddenTestCases: [
    { input: '5\n1 2 3 4 5', output: '15' },
    { input: '5\n-1 -2 -3 -4 -5', output: '-1' },
    { input: '6\n2 -1 2 3 4 -5', output: '10' }
  ],
  startCode: [
    { language: 'C++', initialCode: '#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n    \n    return 0;\n}' },
    { language: 'Java', initialCode: 'import java.util.*;\npublic class Main{\n    public static void main(String[] args){\n        \n    }\n}' },
    { language: 'JavaScript', initialCode: 'const readline=require("readline");\nconst rl=readline.createInterface({input:process.stdin});\nconst lines=[];\nrl.on("line",l=>lines.push(l));\nrl.on("close",()=>{\n    \n});' },
    { language: 'Python', initialCode: '# Solve here\n' }
  ],
  referenceSolution: [
    { language: 'C++', completeCode: '#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n    int n; cin>>n;\n    int x; cin>>x;\n    int cur=x,best=x;\n    for(int i=1;i<n;i++){\n        cin>>x;\n        cur=max(x,cur+x);\n        best=max(best,cur);\n    }\n    cout<<best<<endl;\n}' },
    { language: 'Java', completeCode: 'import java.util.*;\npublic class Main{\n    public static void main(String[] args){\n        Scanner sc=new Scanner(System.in);\n        int n=sc.nextInt();\n        int cur=sc.nextInt(),best=cur;\n        for(int i=1;i<n;i++){\n            int x=sc.nextInt();\n            cur=Math.max(x,cur+x);\n            best=Math.max(best,cur);\n        }\n        System.out.println(best);\n    }\n}' },
    { language: 'JavaScript', completeCode: 'const readline=require("readline");\nconst rl=readline.createInterface({input:process.stdin});\nconst lines=[];\nrl.on("line",l=>lines.push(l));\nrl.on("close",()=>{\n    const a=lines[1].split(" ").map(Number);\n    let cur=a[0],best=a[0];\n    for(let i=1;i<a.length;i++){\n        cur=Math.max(a[i],cur+a[i]);\n        best=Math.max(best,cur);\n    }\n    console.log(best);\n});' },
    { language: 'Python', completeCode: 'n=int(input())\na=list(map(int,input().split()))\ncur=best=a[0]\nfor x in a[1:]:\n    cur=max(x,cur+x)\n    best=max(best,cur)\nprint(best)' }
  ],
  problemCreator: creatorId
},

// ─────────────── 4. Palindrome Check ───────────────
{
  title: 'Palindrome Check',
  description: 'Given a string s, determine if it is a palindrome (reads the same forwards and backwards).\n\nInput: A single string s (lowercase letters only).\nOutput: Print "true" if palindrome, "false" otherwise.\n\nConstraints:\n- 1 <= |s| <= 10^5',
  difficulty: 'easy',
  tags: 'array',
  visibleTestCases: [
    { input: 'racecar', output: 'true', explanation: 'racecar is a palindrome.' },
    { input: 'hello', output: 'false', explanation: 'hello is not a palindrome.' }
  ],
  hiddenTestCases: [
    { input: 'a', output: 'true' },
    { input: 'abba', output: 'true' },
    { input: 'abcd', output: 'false' }
  ],
  startCode: [
    { language: 'C++', initialCode: '#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n    \n    return 0;\n}' },
    { language: 'Java', initialCode: 'import java.util.*;\npublic class Main{\n    public static void main(String[] args){\n        \n    }\n}' },
    { language: 'JavaScript', initialCode: 'const readline=require("readline");\nconst rl=readline.createInterface({input:process.stdin});\nrl.on("line",(s)=>{\n    \n});' },
    { language: 'Python', initialCode: '# Solve here\n' }
  ],
  referenceSolution: [
    { language: 'C++', completeCode: '#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n    string s; cin>>s;\n    string r=s; reverse(r.begin(),r.end());\n    cout<<(s==r?"true":"false")<<endl;\n}' },
    { language: 'Java', completeCode: 'import java.util.*;\npublic class Main{\n    public static void main(String[] args){\n        String s=new Scanner(System.in).next();\n        System.out.println(s.equals(new StringBuilder(s).reverse().toString())?"true":"false");\n    }\n}' },
    { language: 'JavaScript', completeCode: 'const readline=require("readline");\nconst rl=readline.createInterface({input:process.stdin});\nrl.on("line",(s)=>{\n    console.log(s===s.split("").reverse().join("")?"true":"false");\n});' },
    { language: 'Python', completeCode: 's=input()\nprint("true" if s==s[::-1] else "false")' }
  ],
  problemCreator: creatorId
},

// ─────────────── 5. Merge Two Sorted Arrays ───────────────
{
  title: 'Merge Two Sorted Arrays',
  description: 'Given two sorted arrays, merge them into a single sorted array.\n\nInput:\nFirst line: n\nSecond line: n sorted integers\nThird line: m\nFourth line: m sorted integers\n\nOutput: Print the merged sorted array.\n\nConstraints:\n- 1 <= n, m <= 10^5',
  difficulty: 'easy',
  tags: 'array',
  visibleTestCases: [
    { input: '3\n1 3 5\n3\n2 4 6', output: '1 2 3 4 5 6', explanation: 'Merged and sorted.' },
    { input: '2\n1 4\n3\n2 3 5', output: '1 2 3 4 5', explanation: 'Interleaved merge.' }
  ],
  hiddenTestCases: [
    { input: '1\n1\n1\n2', output: '1 2' },
    { input: '3\n1 1 1\n3\n1 1 1', output: '1 1 1 1 1 1' },
    { input: '4\n1 2 3 4\n1\n0', output: '0 1 2 3 4' }
  ],
  startCode: [
    { language: 'C++', initialCode: '#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n    \n    return 0;\n}' },
    { language: 'Java', initialCode: 'import java.util.*;\npublic class Main{\n    public static void main(String[] args){\n        \n    }\n}' },
    { language: 'JavaScript', initialCode: 'const readline=require("readline");\nconst rl=readline.createInterface({input:process.stdin});\nconst lines=[];\nrl.on("line",l=>lines.push(l));\nrl.on("close",()=>{\n    \n});' },
    { language: 'Python', initialCode: '# Solve here\n' }
  ],
  referenceSolution: [
    { language: 'C++', completeCode: '#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n    int n; cin>>n;\n    vector<int> a(n); for(int i=0;i<n;i++) cin>>a[i];\n    int m; cin>>m;\n    vector<int> b(m); for(int i=0;i<m;i++) cin>>b[i];\n    vector<int> r;\n    int i=0,j=0;\n    while(i<n&&j<m){ if(a[i]<=b[j]) r.push_back(a[i++]); else r.push_back(b[j++]); }\n    while(i<n) r.push_back(a[i++]);\n    while(j<m) r.push_back(b[j++]);\n    for(int k=0;k<(int)r.size();k++){ if(k) cout<<" "; cout<<r[k]; }\n    cout<<endl;\n}' },
    { language: 'Java', completeCode: 'import java.util.*;\npublic class Main{\n    public static void main(String[] args){\n        Scanner sc=new Scanner(System.in);\n        int n=sc.nextInt(); int[] a=new int[n]; for(int i=0;i<n;i++) a[i]=sc.nextInt();\n        int m=sc.nextInt(); int[] b=new int[m]; for(int i=0;i<m;i++) b[i]=sc.nextInt();\n        StringBuilder sb=new StringBuilder();\n        int i=0,j=0;\n        while(i<n&&j<m){if(sb.length()>0)sb.append(" ");if(a[i]<=b[j])sb.append(a[i++]);else sb.append(b[j++]);}\n        while(i<n){if(sb.length()>0)sb.append(" ");sb.append(a[i++]);}\n        while(j<m){if(sb.length()>0)sb.append(" ");sb.append(b[j++]);}\n        System.out.println(sb);\n    }\n}' },
    { language: 'JavaScript', completeCode: 'const readline=require("readline");\nconst rl=readline.createInterface({input:process.stdin});\nconst lines=[];\nrl.on("line",l=>lines.push(l));\nrl.on("close",()=>{\n    const a=lines[1].split(" ").map(Number);\n    const b=lines[3].split(" ").map(Number);\n    const r=[];let i=0,j=0;\n    while(i<a.length&&j<b.length){if(a[i]<=b[j])r.push(a[i++]);else r.push(b[j++]);}\n    while(i<a.length)r.push(a[i++]);\n    while(j<b.length)r.push(b[j++]);\n    console.log(r.join(" "));\n});' },
    { language: 'Python', completeCode: 'n=int(input())\na=list(map(int,input().split()))\nm=int(input())\nb=list(map(int,input().split()))\nr=[]\ni=j=0\nwhile i<n and j<m:\n    if a[i]<=b[j]: r.append(a[i]);i+=1\n    else: r.append(b[j]);j+=1\nr.extend(a[i:])\nr.extend(b[j:])\nprint(*r)' }
  ],
  problemCreator: creatorId
},

// ─────────────── 6. Climbing Stairs ───────────────
{
  title: 'Climbing Stairs',
  description: 'You are climbing a staircase with n steps. Each time you can climb 1 or 2 steps. How many distinct ways can you climb to the top?\n\nInput: A single integer n.\nOutput: Print the number of distinct ways.\n\nConstraints:\n- 1 <= n <= 45',
  difficulty: 'easy',
  tags: 'dp',
  visibleTestCases: [
    { input: '2', output: '2', explanation: '1+1 or 2. Two ways.' },
    { input: '3', output: '3', explanation: '1+1+1, 1+2, 2+1. Three ways.' }
  ],
  hiddenTestCases: [
    { input: '1', output: '1' },
    { input: '5', output: '8' },
    { input: '10', output: '89' },
    { input: '20', output: '10946' }
  ],
  startCode: [
    { language: 'C++', initialCode: '#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n    \n    return 0;\n}' },
    { language: 'Java', initialCode: 'import java.util.*;\npublic class Main{\n    public static void main(String[] args){\n        \n    }\n}' },
    { language: 'JavaScript', initialCode: 'const readline=require("readline");\nconst rl=readline.createInterface({input:process.stdin});\nrl.on("line",(l)=>{\n    \n});' },
    { language: 'Python', initialCode: '# Solve here\n' }
  ],
  referenceSolution: [
    { language: 'C++', completeCode: '#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n    int n; cin>>n;\n    if(n<=2){cout<<n<<endl;return 0;}\n    int a=1,b=2;\n    for(int i=3;i<=n;i++){int c=a+b;a=b;b=c;}\n    cout<<b<<endl;\n}' },
    { language: 'Java', completeCode: 'import java.util.*;\npublic class Main{\n    public static void main(String[] args){\n        int n=new Scanner(System.in).nextInt();\n        if(n<=2){System.out.println(n);return;}\n        int a=1,b=2;\n        for(int i=3;i<=n;i++){int c=a+b;a=b;b=c;}\n        System.out.println(b);\n    }\n}' },
    { language: 'JavaScript', completeCode: 'const readline=require("readline");\nconst rl=readline.createInterface({input:process.stdin});\nrl.on("line",(l)=>{\n    const n=parseInt(l);\n    if(n<=2){console.log(n);return;}\n    let a=1,b=2;\n    for(let i=3;i<=n;i++){let c=a+b;a=b;b=c;}\n    console.log(b);\n});' },
    { language: 'Python', completeCode: 'n=int(input())\nif n<=2:print(n)\nelse:\n    a,b=1,2\n    for _ in range(3,n+1):a,b=b,a+b\n    print(b)' }
  ],
  problemCreator: creatorId
},

// ─────────────── 7. Fibonacci Number ───────────────
{
  title: 'Fibonacci Number',
  description: 'Find the nth Fibonacci number. F(0)=0, F(1)=1, F(n)=F(n-1)+F(n-2).\n\nInput: A single integer n.\nOutput: Print F(n).\n\nConstraints:\n- 0 <= n <= 30',
  difficulty: 'easy',
  tags: 'dp',
  visibleTestCases: [
    { input: '0', output: '0', explanation: 'F(0) = 0' },
    { input: '5', output: '5', explanation: 'F(5) = 5 (0,1,1,2,3,5)' }
  ],
  hiddenTestCases: [
    { input: '1', output: '1' },
    { input: '10', output: '55' },
    { input: '20', output: '6765' },
    { input: '30', output: '832040' }
  ],
  startCode: [
    { language: 'C++', initialCode: '#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n    \n    return 0;\n}' },
    { language: 'Java', initialCode: 'import java.util.*;\npublic class Main{\n    public static void main(String[] args){\n        \n    }\n}' },
    { language: 'JavaScript', initialCode: 'const readline=require("readline");\nconst rl=readline.createInterface({input:process.stdin});\nrl.on("line",(l)=>{\n    \n});' },
    { language: 'Python', initialCode: '# Solve here\n' }
  ],
  referenceSolution: [
    { language: 'C++', completeCode: '#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n    int n; cin>>n;\n    if(n<=1){cout<<n<<endl;return 0;}\n    int a=0,b=1;\n    for(int i=2;i<=n;i++){int c=a+b;a=b;b=c;}\n    cout<<b<<endl;\n}' },
    { language: 'Java', completeCode: 'import java.util.*;\npublic class Main{\n    public static void main(String[] args){\n        int n=new Scanner(System.in).nextInt();\n        if(n<=1){System.out.println(n);return;}\n        int a=0,b=1;\n        for(int i=2;i<=n;i++){int c=a+b;a=b;b=c;}\n        System.out.println(b);\n    }\n}' },
    { language: 'JavaScript', completeCode: 'const readline=require("readline");\nconst rl=readline.createInterface({input:process.stdin});\nrl.on("line",(l)=>{\n    const n=parseInt(l);\n    if(n<=1){console.log(n);return;}\n    let a=0,b=1;\n    for(let i=2;i<=n;i++){let c=a+b;a=b;b=c;}\n    console.log(b);\n});' },
    { language: 'Python', completeCode: 'n=int(input())\nif n<=1:print(n)\nelse:\n    a,b=0,1\n    for _ in range(2,n+1):a,b=b,a+b\n    print(b)' }
  ],
  problemCreator: creatorId
},

// ─────────────── 8. Longest Common Subsequence ───────────────
{
  title: 'Longest Common Subsequence',
  description: 'Given two strings s1 and s2, find the length of their longest common subsequence.\n\nInput: Two lines, each containing a string.\nOutput: Print the length of the LCS.\n\nConstraints:\n- 1 <= |s1|, |s2| <= 1000',
  difficulty: 'medium',
  tags: 'dp',
  visibleTestCases: [
    { input: 'abcde\nace', output: '3', explanation: 'LCS is "ace", length 3.' },
    { input: 'abc\nabc', output: '3', explanation: 'Identical strings.' }
  ],
  hiddenTestCases: [
    { input: 'abc\ndef', output: '0' },
    { input: 'abcdef\nacf', output: '3' },
    { input: 'aab\nazb', output: '2' }
  ],
  startCode: [
    { language: 'C++', initialCode: '#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n    \n    return 0;\n}' },
    { language: 'Java', initialCode: 'import java.util.*;\npublic class Main{\n    public static void main(String[] args){\n        \n    }\n}' },
    { language: 'JavaScript', initialCode: 'const readline=require("readline");\nconst rl=readline.createInterface({input:process.stdin});\nconst lines=[];\nrl.on("line",l=>lines.push(l));\nrl.on("close",()=>{\n    \n});' },
    { language: 'Python', initialCode: '# Solve here\n' }
  ],
  referenceSolution: [
    { language: 'C++', completeCode: '#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n    string a,b; cin>>a>>b;\n    int n=a.size(),m=b.size();\n    vector<vector<int>> dp(n+1,vector<int>(m+1,0));\n    for(int i=1;i<=n;i++)\n        for(int j=1;j<=m;j++)\n            dp[i][j]=a[i-1]==b[j-1]?dp[i-1][j-1]+1:max(dp[i-1][j],dp[i][j-1]);\n    cout<<dp[n][m]<<endl;\n}' },
    { language: 'Java', completeCode: 'import java.util.*;\npublic class Main{\n    public static void main(String[] args){\n        Scanner sc=new Scanner(System.in);\n        String a=sc.next(),b=sc.next();\n        int n=a.length(),m=b.length();\n        int[][] dp=new int[n+1][m+1];\n        for(int i=1;i<=n;i++)\n            for(int j=1;j<=m;j++)\n                dp[i][j]=a.charAt(i-1)==b.charAt(j-1)?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1]);\n        System.out.println(dp[n][m]);\n    }\n}' },
    { language: 'JavaScript', completeCode: 'const readline=require("readline");\nconst rl=readline.createInterface({input:process.stdin});\nconst lines=[];\nrl.on("line",l=>lines.push(l));\nrl.on("close",()=>{\n    const a=lines[0],b=lines[1];\n    const n=a.length,m=b.length;\n    const dp=Array.from({length:n+1},()=>Array(m+1).fill(0));\n    for(let i=1;i<=n;i++)\n        for(let j=1;j<=m;j++)\n            dp[i][j]=a[i-1]===b[j-1]?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1]);\n    console.log(dp[n][m]);\n});' },
    { language: 'Python', completeCode: 'a=input()\nb=input()\nn,m=len(a),len(b)\ndp=[[0]*(m+1) for _ in range(n+1)]\nfor i in range(1,n+1):\n    for j in range(1,m+1):\n        dp[i][j]=dp[i-1][j-1]+1 if a[i-1]==b[j-1] else max(dp[i-1][j],dp[i][j-1])\nprint(dp[n][m])' }
  ],
  problemCreator: creatorId
},

// ─────────────── 9. Sort an Array ───────────────
{
  title: 'Sort an Array',
  description: 'Given an array of n integers, sort them in non-decreasing order.\n\nInput: First line contains n. Second line contains n integers.\nOutput: Print the sorted array.\n\nConstraints:\n- 1 <= n <= 10^5\n- -10^9 <= arr[i] <= 10^9',
  difficulty: 'easy',
  tags: 'array',
  visibleTestCases: [
    { input: '5\n5 3 1 4 2', output: '1 2 3 4 5', explanation: 'Sorted in ascending order.' },
    { input: '4\n4 2 2 1', output: '1 2 2 4', explanation: 'Duplicates preserved.' }
  ],
  hiddenTestCases: [
    { input: '1\n1', output: '1' },
    { input: '3\n-1 0 1', output: '-1 0 1' },
    { input: '5\n5 4 3 2 1', output: '1 2 3 4 5' }
  ],
  startCode: [
    { language: 'C++', initialCode: '#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n    \n    return 0;\n}' },
    { language: 'Java', initialCode: 'import java.util.*;\npublic class Main{\n    public static void main(String[] args){\n        \n    }\n}' },
    { language: 'JavaScript', initialCode: 'const readline=require("readline");\nconst rl=readline.createInterface({input:process.stdin});\nconst lines=[];\nrl.on("line",l=>lines.push(l));\nrl.on("close",()=>{\n    \n});' },
    { language: 'Python', initialCode: '# Solve here\n' }
  ],
  referenceSolution: [
    { language: 'C++', completeCode: '#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n    int n; cin>>n;\n    vector<int> a(n);\n    for(int i=0;i<n;i++) cin>>a[i];\n    sort(a.begin(),a.end());\n    for(int i=0;i<n;i++){ if(i) cout<<" "; cout<<a[i]; }\n    cout<<endl;\n}' },
    { language: 'Java', completeCode: 'import java.util.*;\npublic class Main{\n    public static void main(String[] args){\n        Scanner sc=new Scanner(System.in);\n        int n=sc.nextInt(); int[] a=new int[n];\n        for(int i=0;i<n;i++) a[i]=sc.nextInt();\n        Arrays.sort(a);\n        StringBuilder sb=new StringBuilder();\n        for(int i=0;i<n;i++){if(i>0)sb.append(" ");sb.append(a[i]);}\n        System.out.println(sb);\n    }\n}' },
    { language: 'JavaScript', completeCode: 'const readline=require("readline");\nconst rl=readline.createInterface({input:process.stdin});\nconst lines=[];\nrl.on("line",l=>lines.push(l));\nrl.on("close",()=>{\n    const a=lines[1].split(" ").map(Number);\n    a.sort((x,y)=>x-y);\n    console.log(a.join(" "));\n});' },
    { language: 'Python', completeCode: 'n=int(input())\na=list(map(int,input().split()))\na.sort()\nprint(*a)' }
  ],
  problemCreator: creatorId
},

// ─────────────── 10. Container With Most Water ───────────────
{
  title: 'Container With Most Water',
  description: 'Given n non-negative integers representing heights of vertical lines, find two lines that together with the x-axis form a container that holds the most water.\n\nInput: First line contains n. Second line contains n integers (heights).\nOutput: Print the maximum area.\n\nConstraints:\n- 2 <= n <= 10^5\n- 0 <= height[i] <= 10^4',
  difficulty: 'medium',
  tags: 'array',
  visibleTestCases: [
    { input: '9\n1 8 6 2 5 4 8 3 7', output: '49', explanation: 'Lines at index 1 and 8, area = min(8,7)*7 = 49.' },
    { input: '2\n1 1', output: '1', explanation: 'Only two lines, area = 1.' }
  ],
  hiddenTestCases: [
    { input: '3\n1 2 1', output: '2' },
    { input: '4\n1 1 1 1', output: '3' },
    { input: '5\n5 4 3 2 1', output: '6' }
  ],
  startCode: [
    { language: 'C++', initialCode: '#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n    \n    return 0;\n}' },
    { language: 'Java', initialCode: 'import java.util.*;\npublic class Main{\n    public static void main(String[] args){\n        \n    }\n}' },
    { language: 'JavaScript', initialCode: 'const readline=require("readline");\nconst rl=readline.createInterface({input:process.stdin});\nconst lines=[];\nrl.on("line",l=>lines.push(l));\nrl.on("close",()=>{\n    \n});' },
    { language: 'Python', initialCode: '# Solve here\n' }
  ],
  referenceSolution: [
    { language: 'C++', completeCode: '#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n    int n; cin>>n;\n    vector<int> h(n); for(int i=0;i<n;i++) cin>>h[i];\n    int l=0,r=n-1,ans=0;\n    while(l<r){\n        ans=max(ans,min(h[l],h[r])*(r-l));\n        if(h[l]<h[r]) l++; else r--;\n    }\n    cout<<ans<<endl;\n}' },
    { language: 'Java', completeCode: 'import java.util.*;\npublic class Main{\n    public static void main(String[] args){\n        Scanner sc=new Scanner(System.in);\n        int n=sc.nextInt(); int[] h=new int[n];\n        for(int i=0;i<n;i++) h[i]=sc.nextInt();\n        int l=0,r=n-1,ans=0;\n        while(l<r){\n            ans=Math.max(ans,Math.min(h[l],h[r])*(r-l));\n            if(h[l]<h[r]) l++; else r--;\n        }\n        System.out.println(ans);\n    }\n}' },
    { language: 'JavaScript', completeCode: 'const readline=require("readline");\nconst rl=readline.createInterface({input:process.stdin});\nconst lines=[];\nrl.on("line",l=>lines.push(l));\nrl.on("close",()=>{\n    const h=lines[1].split(" ").map(Number);\n    let l=0,r=h.length-1,ans=0;\n    while(l<r){\n        ans=Math.max(ans,Math.min(h[l],h[r])*(r-l));\n        if(h[l]<h[r]) l++; else r--;\n    }\n    console.log(ans);\n});' },
    { language: 'Python', completeCode: 'n=int(input())\nh=list(map(int,input().split()))\nl,r,ans=0,n-1,0\nwhile l<r:\n    ans=max(ans,min(h[l],h[r])*(r-l))\n    if h[l]<h[r]:l+=1\n    else:r-=1\nprint(ans)' }
  ],
  problemCreator: creatorId
}

  ];
}

main().catch(err => { console.error(err); process.exit(1); });
