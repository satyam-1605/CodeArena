/**
 * Align reference solutions with starter code structure.
 * Each reference solution = starter code + filled-in algorithm.
 * Same input parsing, same variable names — only the "solution" section differs.
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Problem = require('../src/models/problem');

const PROBLEMS = {

// ═══════════════════════════════════════════════════════════════
// 1. TWO SUM
// ═══════════════════════════════════════════════════════════════
'Two Sum': {
  starter: {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    int target; cin >> target;

    // Your solution here — print two indices separated by space

    return 0;
}`,
    'C': `#include <stdio.h>

int main() {
    int n; scanf("%d", &n);
    int nums[10000];
    for (int i = 0; i < n; i++) scanf("%d", &nums[i]);
    int target; scanf("%d", &target);

    // Your solution here — printf two indices separated by space

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int target = sc.nextInt();

        // Your solution here — print two indices separated by space
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on("line", l => lines.push(l));
rl.on("close", () => {
    const n = parseInt(lines[0]);
    const nums = lines[1].split(" ").map(Number);
    const target = parseInt(lines[2]);

    // Your solution here — console.log two indices separated by space
});`,
    'Python': `n = int(input())
nums = list(map(int, input().split()))
target = int(input())

# Your solution here — print two indices separated by space`,
    'Go': `package main

import (
    "bufio"
    "fmt"
    "os"
)

func main() {
    reader := bufio.NewReader(os.Stdin)
    var n int
    fmt.Fscan(reader, &n)
    nums := make([]int, n)
    for i := 0; i < n; i++ {
        fmt.Fscan(reader, &nums[i])
    }
    var target int
    fmt.Fscan(reader, &target)

    // Your solution here — fmt.Println two indices separated by space
    _ = nums
    _ = target
}`,
    'Rust': `use std::io::{self, Read};

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let mut it = input.split_whitespace();
    let n: usize = it.next().unwrap().parse().unwrap();
    let nums: Vec<i64> = (0..n).map(|_| it.next().unwrap().parse().unwrap()).collect();
    let target: i64 = it.next().unwrap().parse().unwrap();

    // Your solution here — println! two indices separated by space
    let _ = (nums, target);
}`,
    'TypeScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines: string[] = [];
rl.on("line", (l: string) => lines.push(l));
rl.on("close", () => {
    const n: number = parseInt(lines[0]);
    const nums: number[] = lines[1].split(" ").map(Number);
    const target: number = parseInt(lines[2]);

    // Your solution here — console.log two indices separated by space
});`
  },
  solution: {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    int target; cin >> target;

    unordered_map<int, int> seen;
    for (int i = 0; i < n; i++) {
        int need = target - nums[i];
        if (seen.count(need)) { cout << seen[need] << " " << i; return 0; }
        seen[nums[i]] = i;
    }

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int target = sc.nextInt();

        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < n; i++) {
            int need = target - nums[i];
            if (seen.containsKey(need)) { System.out.println(seen.get(need) + " " + i); return; }
            seen.put(nums[i], i);
        }
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on("line", l => lines.push(l));
rl.on("close", () => {
    const n = parseInt(lines[0]);
    const nums = lines[1].split(" ").map(Number);
    const target = parseInt(lines[2]);

    const seen = {};
    for (let i = 0; i < n; i++) {
        const need = target - nums[i];
        if (seen[need] !== undefined) { console.log(seen[need] + " " + i); return; }
        seen[nums[i]] = i;
    }
});`,
    'Python': `n = int(input())
nums = list(map(int, input().split()))
target = int(input())

seen = {}
for i in range(n):
    need = target - nums[i]
    if need in seen:
        print(seen[need], i)
        break
    seen[nums[i]] = i`
  }
},

// ═══════════════════════════════════════════════════════════════
// 2. REVERSE ARRAY
// ═══════════════════════════════════════════════════════════════
'Reverse Array': {
  starter: {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> arr(n);
    for (int i = 0; i < n; i++) cin >> arr[i];

    // Your solution here — print the reversed array

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();

        // Your solution here — print the reversed array
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on("line", l => lines.push(l));
rl.on("close", () => {
    const n = parseInt(lines[0]);
    const arr = lines[1].split(" ").map(Number);

    // Your solution here — console.log the reversed array
});`,
    'Python': `n = int(input())
arr = list(map(int, input().split()))

# Your solution here — print the reversed array`
  },
  solution: {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> arr(n);
    for (int i = 0; i < n; i++) cin >> arr[i];

    for (int i = n - 1; i >= 0; i--) {
        if (i < n - 1) cout << " ";
        cout << arr[i];
    }
    cout << endl;

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();

        StringBuilder sb = new StringBuilder();
        for (int i = n - 1; i >= 0; i--) {
            if (i < n - 1) sb.append(" ");
            sb.append(arr[i]);
        }
        System.out.println(sb);
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on("line", l => lines.push(l));
rl.on("close", () => {
    const n = parseInt(lines[0]);
    const arr = lines[1].split(" ").map(Number);

    console.log(arr.reverse().join(" "));
});`,
    'Python': `n = int(input())
arr = list(map(int, input().split()))

print(*arr[::-1])`
  }
},

// ═══════════════════════════════════════════════════════════════
// 3. MAXIMUM SUBARRAY SUM
// ═══════════════════════════════════════════════════════════════
'Maximum Subarray Sum': {
  starter: {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> arr(n);
    for (int i = 0; i < n; i++) cin >> arr[i];

    // Your solution here — print the maximum subarray sum (Kadane's algorithm)

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();

        // Your solution here — print the maximum subarray sum
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on("line", l => lines.push(l));
rl.on("close", () => {
    const n = parseInt(lines[0]);
    const arr = lines[1].split(" ").map(Number);

    // Your solution here — console.log the maximum subarray sum
});`,
    'Python': `n = int(input())
arr = list(map(int, input().split()))

# Your solution here — print the maximum subarray sum`
  },
  solution: {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> arr(n);
    for (int i = 0; i < n; i++) cin >> arr[i];

    int cur = arr[0], best = arr[0];
    for (int i = 1; i < n; i++) {
        cur = max(arr[i], cur + arr[i]);
        best = max(best, cur);
    }
    cout << best << endl;

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();

        int cur = arr[0], best = arr[0];
        for (int i = 1; i < n; i++) {
            cur = Math.max(arr[i], cur + arr[i]);
            best = Math.max(best, cur);
        }
        System.out.println(best);
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on("line", l => lines.push(l));
rl.on("close", () => {
    const n = parseInt(lines[0]);
    const arr = lines[1].split(" ").map(Number);

    let cur = arr[0], best = arr[0];
    for (let i = 1; i < n; i++) {
        cur = Math.max(arr[i], cur + arr[i]);
        best = Math.max(best, cur);
    }
    console.log(best);
});`,
    'Python': `n = int(input())
arr = list(map(int, input().split()))

cur = best = arr[0]
for i in range(1, n):
    cur = max(arr[i], cur + arr[i])
    best = max(best, cur)
print(best)`
  }
},

// ═══════════════════════════════════════════════════════════════
// 4. PALINDROME CHECK
// ═══════════════════════════════════════════════════════════════
'Palindrome Check': {
  starter: {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    string s; cin >> s;

    // Your solution here — print "true" or "false"

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        String s = new Scanner(System.in).next();

        // Your solution here — print "true" or "false"
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
rl.on("line", (s) => {

    // Your solution here — console.log "true" or "false"

});`,
    'Python': `s = input()

# Your solution here — print "true" or "false"`
  },
  solution: {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    string s; cin >> s;

    string r = s;
    reverse(r.begin(), r.end());
    cout << (s == r ? "true" : "false") << endl;

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        String s = new Scanner(System.in).next();

        String reversed = new StringBuilder(s).reverse().toString();
        System.out.println(s.equals(reversed) ? "true" : "false");
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
rl.on("line", (s) => {

    const reversed = s.split("").reverse().join("");
    console.log(s === reversed ? "true" : "false");

});`,
    'Python': `s = input()

print("true" if s == s[::-1] else "false")`
  }
},

// ═══════════════════════════════════════════════════════════════
// 5. MERGE TWO SORTED ARRAYS
// ═══════════════════════════════════════════════════════════════
'Merge Two Sorted Arrays': {
  starter: {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    int m; cin >> m;
    vector<int> b(m);
    for (int i = 0; i < m; i++) cin >> b[i];

    // Your solution here — print the merged sorted array

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int m = sc.nextInt();
        int[] b = new int[m];
        for (int i = 0; i < m; i++) b[i] = sc.nextInt();

        // Your solution here — print the merged sorted array
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on("line", l => lines.push(l));
rl.on("close", () => {
    const n = parseInt(lines[0]);
    const a = lines[1].split(" ").map(Number);
    const m = parseInt(lines[2]);
    const b = lines[3].split(" ").map(Number);

    // Your solution here — console.log the merged sorted array
});`,
    'Python': `n = int(input())
a = list(map(int, input().split()))
m = int(input())
b = list(map(int, input().split()))

# Your solution here — print the merged sorted array`
  },
  solution: {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    int m; cin >> m;
    vector<int> b(m);
    for (int i = 0; i < m; i++) cin >> b[i];

    vector<int> merged;
    int i = 0, j = 0;
    while (i < n && j < m) {
        if (a[i] <= b[j]) merged.push_back(a[i++]);
        else merged.push_back(b[j++]);
    }
    while (i < n) merged.push_back(a[i++]);
    while (j < m) merged.push_back(b[j++]);
    for (int k = 0; k < (int)merged.size(); k++) {
        if (k) cout << " ";
        cout << merged[k];
    }
    cout << endl;

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int m = sc.nextInt();
        int[] b = new int[m];
        for (int i = 0; i < m; i++) b[i] = sc.nextInt();

        StringBuilder sb = new StringBuilder();
        int i = 0, j = 0;
        while (i < n && j < m) {
            if (sb.length() > 0) sb.append(" ");
            if (a[i] <= b[j]) sb.append(a[i++]);
            else sb.append(b[j++]);
        }
        while (i < n) { sb.append(" ").append(a[i++]); }
        while (j < m) { sb.append(" ").append(b[j++]); }
        System.out.println(sb);
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on("line", l => lines.push(l));
rl.on("close", () => {
    const n = parseInt(lines[0]);
    const a = lines[1].split(" ").map(Number);
    const m = parseInt(lines[2]);
    const b = lines[3].split(" ").map(Number);

    const merged = [];
    let i = 0, j = 0;
    while (i < n && j < m) {
        if (a[i] <= b[j]) merged.push(a[i++]);
        else merged.push(b[j++]);
    }
    while (i < n) merged.push(a[i++]);
    while (j < m) merged.push(b[j++]);
    console.log(merged.join(" "));
});`,
    'Python': `n = int(input())
a = list(map(int, input().split()))
m = int(input())
b = list(map(int, input().split()))

merged = []
i = j = 0
while i < n and j < m:
    if a[i] <= b[j]:
        merged.append(a[i]); i += 1
    else:
        merged.append(b[j]); j += 1
merged.extend(a[i:])
merged.extend(b[j:])
print(*merged)`
  }
},

// ═══════════════════════════════════════════════════════════════
// 6. CLIMBING STAIRS
// ═══════════════════════════════════════════════════════════════
'Climbing Stairs': {
  starter: {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;

    // Your solution here — print the number of distinct ways

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();

        // Your solution here — print the number of distinct ways
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
rl.on("line", (l) => {
    const n = parseInt(l);

    // Your solution here — console.log the number of distinct ways
});`,
    'Python': `n = int(input())

# Your solution here — print the number of distinct ways`
  },
  solution: {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;

    if (n <= 2) { cout << n << endl; return 0; }
    int a = 1, b = 2;
    for (int i = 3; i <= n; i++) { int c = a + b; a = b; b = c; }
    cout << b << endl;

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();

        if (n <= 2) { System.out.println(n); return; }
        int a = 1, b = 2;
        for (int i = 3; i <= n; i++) { int c = a + b; a = b; b = c; }
        System.out.println(b);
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
rl.on("line", (l) => {
    const n = parseInt(l);

    if (n <= 2) { console.log(n); return; }
    let a = 1, b = 2;
    for (let i = 3; i <= n; i++) { const c = a + b; a = b; b = c; }
    console.log(b);
});`,
    'Python': `n = int(input())

if n <= 2:
    print(n)
else:
    a, b = 1, 2
    for _ in range(3, n + 1):
        a, b = b, a + b
    print(b)`
  }
},

// ═══════════════════════════════════════════════════════════════
// 7. FIBONACCI NUMBER
// ═══════════════════════════════════════════════════════════════
'Fibonacci Number': {
  starter: {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;

    // Your solution here — print F(n)

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();

        // Your solution here — print F(n)
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
rl.on("line", (l) => {
    const n = parseInt(l);

    // Your solution here — console.log F(n)
});`,
    'Python': `n = int(input())

# Your solution here — print F(n)`
  },
  solution: {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;

    if (n <= 1) { cout << n << endl; return 0; }
    long long a = 0, b = 1;
    for (int i = 2; i <= n; i++) { long long c = a + b; a = b; b = c; }
    cout << b << endl;

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();

        if (n <= 1) { System.out.println(n); return; }
        long a = 0, b = 1;
        for (int i = 2; i <= n; i++) { long c = a + b; a = b; b = c; }
        System.out.println(b);
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
rl.on("line", (l) => {
    const n = parseInt(l);

    if (n <= 1) { console.log(n); return; }
    let a = 0, b = 1;
    for (let i = 2; i <= n; i++) { const c = a + b; a = b; b = c; }
    console.log(b);
});`,
    'Python': `n = int(input())

if n <= 1:
    print(n)
else:
    a, b = 0, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    print(b)`
  }
},

// ═══════════════════════════════════════════════════════════════
// 8. LONGEST COMMON SUBSEQUENCE
// ═══════════════════════════════════════════════════════════════
'Longest Common Subsequence': {
  starter: {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    string s1, s2;
    cin >> s1 >> s2;

    // Your solution here — print the length of the LCS

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s1 = sc.next();
        String s2 = sc.next();

        // Your solution here — print the length of the LCS
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on("line", l => lines.push(l));
rl.on("close", () => {
    const s1 = lines[0];
    const s2 = lines[1];

    // Your solution here — console.log the length of the LCS
});`,
    'Python': `s1 = input()
s2 = input()

# Your solution here — print the length of the LCS`
  },
  solution: {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    string s1, s2;
    cin >> s1 >> s2;

    int n = s1.size(), m = s2.size();
    vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            dp[i][j] = s1[i - 1] == s2[j - 1] ? dp[i - 1][j - 1] + 1 : max(dp[i - 1][j], dp[i][j - 1]);
    cout << dp[n][m] << endl;

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s1 = sc.next();
        String s2 = sc.next();

        int n = s1.length(), m = s2.length();
        int[][] dp = new int[n + 1][m + 1];
        for (int i = 1; i <= n; i++)
            for (int j = 1; j <= m; j++)
                dp[i][j] = s1.charAt(i - 1) == s2.charAt(j - 1) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
        System.out.println(dp[n][m]);
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on("line", l => lines.push(l));
rl.on("close", () => {
    const s1 = lines[0];
    const s2 = lines[1];

    const n = s1.length, m = s2.length;
    const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
    for (let i = 1; i <= n; i++)
        for (let j = 1; j <= m; j++)
            dp[i][j] = s1[i - 1] === s2[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    console.log(dp[n][m]);
});`,
    'Python': `s1 = input()
s2 = input()

n, m = len(s1), len(s2)
dp = [[0] * (m + 1) for _ in range(n + 1)]
for i in range(1, n + 1):
    for j in range(1, m + 1):
        dp[i][j] = dp[i-1][j-1] + 1 if s1[i-1] == s2[j-1] else max(dp[i-1][j], dp[i][j-1])
print(dp[n][m])`
  }
},

// ═══════════════════════════════════════════════════════════════
// 9. SORT AN ARRAY
// ═══════════════════════════════════════════════════════════════
'Sort an Array': {
  starter: {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> arr(n);
    for (int i = 0; i < n; i++) cin >> arr[i];

    // Your solution here — print the sorted array

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();

        // Your solution here — print the sorted array
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on("line", l => lines.push(l));
rl.on("close", () => {
    const n = parseInt(lines[0]);
    const arr = lines[1].split(" ").map(Number);

    // Your solution here — console.log the sorted array
});`,
    'Python': `n = int(input())
arr = list(map(int, input().split()))

# Your solution here — print the sorted array`
  },
  solution: {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> arr(n);
    for (int i = 0; i < n; i++) cin >> arr[i];

    sort(arr.begin(), arr.end());
    for (int i = 0; i < n; i++) {
        if (i) cout << " ";
        cout << arr[i];
    }
    cout << endl;

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();

        Arrays.sort(arr);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) sb.append(" ");
            sb.append(arr[i]);
        }
        System.out.println(sb);
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on("line", l => lines.push(l));
rl.on("close", () => {
    const n = parseInt(lines[0]);
    const arr = lines[1].split(" ").map(Number);

    arr.sort((a, b) => a - b);
    console.log(arr.join(" "));
});`,
    'Python': `n = int(input())
arr = list(map(int, input().split()))

arr.sort()
print(*arr)`
  }
},

// ═══════════════════════════════════════════════════════════════
// 10. CONTAINER WITH MOST WATER
// ═══════════════════════════════════════════════════════════════
'Container With Most Water': {
  starter: {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> height(n);
    for (int i = 0; i < n; i++) cin >> height[i];

    // Your solution here — print the maximum area (two-pointer technique)

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] height = new int[n];
        for (int i = 0; i < n; i++) height[i] = sc.nextInt();

        // Your solution here — print the maximum area
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on("line", l => lines.push(l));
rl.on("close", () => {
    const n = parseInt(lines[0]);
    const height = lines[1].split(" ").map(Number);

    // Your solution here — console.log the maximum area
});`,
    'Python': `n = int(input())
height = list(map(int, input().split()))

# Your solution here — print the maximum area`
  },
  solution: {
    'C++': `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> height(n);
    for (int i = 0; i < n; i++) cin >> height[i];

    int l = 0, r = n - 1, ans = 0;
    while (l < r) {
        ans = max(ans, min(height[l], height[r]) * (r - l));
        if (height[l] < height[r]) l++;
        else r--;
    }
    cout << ans << endl;

    return 0;
}`,
    'Java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] height = new int[n];
        for (int i = 0; i < n; i++) height[i] = sc.nextInt();

        int l = 0, r = n - 1, ans = 0;
        while (l < r) {
            ans = Math.max(ans, Math.min(height[l], height[r]) * (r - l));
            if (height[l] < height[r]) l++;
            else r--;
        }
        System.out.println(ans);
    }
}`,
    'JavaScript': `const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on("line", l => lines.push(l));
rl.on("close", () => {
    const n = parseInt(lines[0]);
    const height = lines[1].split(" ").map(Number);

    let l = 0, r = n - 1, ans = 0;
    while (l < r) {
        ans = Math.max(ans, Math.min(height[l], height[r]) * (r - l));
        if (height[l] < height[r]) l++;
        else r--;
    }
    console.log(ans);
});`,
    'Python': `n = int(input())
height = list(map(int, input().split()))

l, r, ans = 0, n - 1, 0
while l < r:
    ans = max(ans, min(height[l], height[r]) * (r - l))
    if height[l] < height[r]:
        l += 1
    else:
        r -= 1
print(ans)`
  }
}

};

async function main() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(process.env.DB_CONNECT_STRING);
  console.log('Connected.\n');

  for (const [title, data] of Object.entries(PROBLEMS)) {
    const problem = await Problem.findOne({ title });
    if (!problem) {
      console.log(`  ⏭ Not found: ${title}`);
      continue;
    }

    problem.startCode = Object.entries(data.starter).map(([language, initialCode]) => ({
      language, initialCode
    }));
    problem.referenceSolution = Object.entries(data.solution).map(([language, completeCode]) => ({
      language, completeCode
    }));

    await problem.save();
    console.log(`  ✓ ${title} — starter: ${Object.keys(data.starter).length} langs, solution: ${Object.keys(data.solution).length} langs`);
  }

  console.log('\nDone!');
  await mongoose.disconnect();
  process.exit(0);
}

main().catch(err => { console.error(err); process.exit(1); });
