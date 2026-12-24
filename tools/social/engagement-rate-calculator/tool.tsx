"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { Working, type WorkingStep } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { formatNumber, formatPercent, readNumber } from "@/lib/money";
import { AddRow, RowCard, useRows } from "@/tools/calculators/_kit/rows";

import {
  comparePosts,
  engagementRate,
  interactionsFor,
  type Basis,
} from "./logic";

const MODES = [
  { value: "one", label: "Post or account" },
  { value: "compare", label: "Compare posts" },
] as const;

const BASES = [
  { value: "views", label: "Views" },
  { value: "reach", label: "Reach" },
  { value: "followers", label: "Followers" },
] as const satisfies readonly { value: Basis; label: string }[];

const EXAMPLE = {
  likes: "420",
  comments: "38",
  shares: "26",
  saves: "56",
  clicks: "",
  posts: "1",
  views: "13,500",
  reach: "9,000",
  followers: "12,000",
  target: "5",
};

const WHOLE = { integer: true, max: 1e12 };

type PostRow = { name: string; interactions: string; audience: string };

/** Asks for the figures of one post, or the totals of several, and gives the rate in three ways. */
const OnePost = () => {
  const { figure, clear } = useFigures(EXAMPLE, { posts: "1" });
  const [basis, setBasis] = useState<Basis>("reach");

  const parts = [
    { label: "Likes or reactions", ...figure("likes", WHOLE) },
    { label: "Comments", ...figure("comments", WHOLE) },
    { label: "Shares", ...figure("shares", WHOLE) },
    { label: "Saves", ...figure("saves", WHOLE) },
    { label: "Clicks", ...figure("clicks", WHOLE) },
  ];
  const posts = figure("posts", { integer: true, min: 1, max: 1e6 });
  const target = figure("target", { exclusiveMin: true, max: 100 });
  const sizes = {
    views: figure("views", { ...WHOLE, exclusiveMin: true }),
    reach: figure("reach", { ...WHOLE, exclusiveMin: true }),
    followers: figure("followers", { ...WHOLE, exclusiveMin: true }),
  };

  const count = posts.number ?? 1;
  const filled = parts.filter((part) => part.number !== undefined);
  const total = filled.reduce((sum, part) => sum + (part.number ?? 0), 0);
  const broken = parts.some((part) => part.error) || Boolean(posts.error);
  // Views and reach grow with every post, but followers don't, so that rate is for an average post.
  const perPost = total / count;
  /** Gives the rate on one basis, when its figure is there. */
  const rateBy = (by: Basis) =>
    engagementRate(by === "followers" ? perPost : total, sizes[by].number);

  const ready = filled.length > 0 && !broken;
  const rate = ready ? rateBy(basis) : undefined;
  const audience = sizes[basis].number;
  const name = BASES.find(({ value }) => value === basis)?.label ?? "";

  const rows = ready
    ? [
        { label: "Interactions", value: formatNumber(total, 0) },
        ...(count > 1
          ? [{ label: "Interactions per post", value: formatNumber(perPost) }]
          : []),
        ...BASES.flatMap(({ value, label }) => {
          const answer = rateBy(value);
          return answer === undefined
            ? []
            : [
                {
                  label: `Rate by ${label.toLowerCase()}`,
                  value: formatPercent(answer),
                  strong: value === basis,
                },
              ];
        }),
        ...(target.number !== undefined && audience !== undefined
          ? [
              {
                label: `Interactions needed for ${formatPercent(target.number)}`,
                value: formatNumber(
                  interactionsFor(target.number, audience),
                  0,
                ),
              },
            ]
          : []),
      ]
    : [];

  const steps: WorkingStep[] =
    rate === undefined || audience === undefined
      ? []
      : [
          {
            label: "Interactions",
            sum: filled
              .map((part) => formatNumber(part.number ?? 0, 0))
              .join(" + "),
            result: formatNumber(total, 0),
          },
          ...(basis === "followers" && count > 1
            ? [
                {
                  label: "For one post",
                  sum: `${formatNumber(total, 0)} ÷ ${formatNumber(count, 0)}`,
                  result: formatNumber(perPost),
                },
              ]
            : []),
          {
            label: `Rate by ${name.toLowerCase()}`,
            sum: `${formatNumber(basis === "followers" ? perPost : total)} ÷ ${formatNumber(audience, 0)} × 100`,
            result: formatPercent(rate),
          },
        ];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {parts.map((part) => (
              <NumberField
                key={part.label}
                label={part.label}
                {...part.props}
              />
            ))}
            <NumberField label="Number of posts" {...posts.props} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <NumberField
              label="Views"
              hint="Called impressions on some platforms"
              {...sizes.views.props}
            />
            <NumberField
              label="Reach"
              hint="People who saw it, each counted once"
              {...sizes.reach.props}
            />
            <NumberField label="Followers" {...sizes.followers.props} />
          </div>
          <NumberField
            label="Target rate"
            suffix="%"
            className="max-w-48"
            {...target.props}
          />
          <FigureActions onClear={clear}>
            <p className="text-sm text-muted">
              Leave empty what your platform doesn&apos;t show. For several
              posts, enter the sums of all of them.
            </p>
          </FigureActions>
        </>
      }
      results={
        <>
          <SegmentedControl
            label="Divide by"
            options={BASES}
            value={basis}
            onChange={setBasis}
          />
          {rate === undefined ? (
            <ResultEmpty>
              {ready
                ? `Enter ${name.toLowerCase()} to see this rate`
                : "Enter likes, comments or other interactions"}
            </ResultEmpty>
          ) : (
            <ResultHero
              label={`Engagement rate by ${name.toLowerCase()}`}
              value={formatPercent(rate)}
            />
          )}
          {rows.length > 0 && (
            <>
              <ResultRows rows={rows} />
              <CopyButton
                value={rows
                  .map((row) => `${row.label}: ${row.value}`)
                  .join("\n")}
                label="Copy results"
              />
            </>
          )}
        </>
      }
      working={<Working steps={steps} />}
    />
  );
};

/** Compares posts by their rates and shows the usual one beside the overall one. */
const ComparePosts = () => {
  const posts = useRows<PostRow>(
    [
      { name: "Behind the scenes", interactions: "310", audience: "5,200" },
      { name: "New product", interactions: "145", audience: "4,800" },
      { name: "Funny clip", interactions: "2,900", audience: "88,000" },
      { name: "Customer story", interactions: "190", audience: "4,100" },
    ],
    { name: "", interactions: "", audience: "" },
    50,
  );
  const list = posts.rows.map((row, index) => ({
    id: row.id,
    name: row.name.trim() || `Post ${index + 1}`,
    interactions: readNumber(row.interactions, WHOLE),
    audience: readNumber(row.audience, { ...WHOLE, exclusiveMin: true }),
  }));
  const ready = list.flatMap(({ name, interactions, audience }) =>
    interactions.value === undefined || audience.value === undefined
      ? []
      : [{ name, interactions: interactions.value, audience: audience.value }],
  );
  const result = comparePosts(ready);

  return (
    <CalculatorLayout
      inputs={
        <>
          <p className="text-sm text-muted">
            Use the same kind of audience for every post: views, or reach.
          </p>
          <ul className="space-y-3">
            {posts.rows.map((row, index) => (
              <RowCard
                key={row.id}
                title={list[index].name}
                onRemove={
                  posts.rows.length > 1 ? () => posts.remove(row.id) : undefined
                }
              >
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <TextField
                    label="Post"
                    className="col-span-2 sm:col-span-1"
                    value={row.name}
                    maxLength={60}
                    onChange={(name) => posts.change(row.id, { name })}
                  />
                  <NumberField
                    label="Interactions"
                    value={row.interactions}
                    error={list[index].interactions.error}
                    onChange={(interactions) =>
                      posts.change(row.id, { interactions })
                    }
                  />
                  <NumberField
                    label="Views or reach"
                    value={row.audience}
                    error={list[index].audience.error}
                    onChange={(audience) => posts.change(row.id, { audience })}
                  />
                </div>
              </RowCard>
            ))}
          </ul>
          <FigureActions onClear={() => posts.clear(2)}>
            <AddRow disabled={posts.full} onClick={() => posts.add()}>
              Add a post
            </AddRow>
          </FigureActions>
        </>
      }
      results={
        result ? (
          <>
            <ResultHero
              label="Usual engagement rate"
              value={formatPercent(result.median)}
              note="The median: half of your posts do better, half do worse."
            />
            <ResultRows
              rows={[
                {
                  label: "All posts together",
                  value: formatPercent(result.overall),
                },
                { label: "Best post", value: result.ranked[0].name },
                { label: "Posts counted", value: String(result.ranked.length) },
              ]}
            />
            <FigureTable
              caption="Posts, best first"
              head={["Post", "Rate"]}
              rows={result.ranked.map((post, index) => [
                `${index + 1}. ${post.name}`,
                formatPercent(post.rate),
              ])}
            />
          </>
        ) : (
          <ResultEmpty>Enter interactions and views of a post</ResultEmpty>
        )
      }
    />
  );
};

/** Engagement rate calculator: one post or account on three bases, or several posts side by side. */
const EngagementRateCalculator = () => {
  const [mode, setMode] = useState<"one" | "compare">("one");
  return (
    <div className="space-y-5">
      <SegmentedControl
        label="What to work out"
        options={MODES}
        value={mode}
        onChange={setMode}
      />
      {/* Both stay in place, so that switching doesn't lose what was typed. */}
      <div hidden={mode !== "one"}>
        <OnePost />
      </div>
      <div hidden={mode !== "compare"}>
        <ComparePosts />
      </div>
    </div>
  );
};

export default EngagementRateCalculator;
