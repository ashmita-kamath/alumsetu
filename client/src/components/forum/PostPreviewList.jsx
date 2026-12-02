import { Link } from "react-router-dom";
import useApi from "../../hooks/useApi";
import { toQuery } from "../../services/api";
import { Alert, EmptyState, Spinner } from "../ui";
import { timeAgo } from "./forumUtils";

/**
 * The latest forum posts in one category, as a short list of links.
 * Used by the Career guidance and Academic support pages.
 */
export default function PostPreviewList({ category, limit = 5, emptyTitle, emptyMessage }) {
  const { data, loading, error } = useApi(`/posts${toQuery({ category, limit })}`);

  if (loading && !data) {
    return (
      <div className="flex justify-center py-8">
        <Spinner />
      </div>
    );
  }
  if (error) return <Alert>{error.message}</Alert>;
  if (!data?.items.length) return <EmptyState title={emptyTitle} message={emptyMessage} />;

  return (
    <ul className="flex flex-col gap-3">
      {data.items.map((post) => (
        <li key={post.id}>
          <Link to={`/forum/${post.id}`} className="panel block p-4 press">
            <p className="font-bold text-ink">{post.title}</p>
            <p className="mt-1 line-clamp-2 text-sm">{post.body}</p>
            <p className="mt-2 text-xs">
              {post.author?.full_name}
              {post.author?.role === "alumni" && " · Alumni"} · {timeAgo(post.created_at)} ·{" "}
              <span className="font-semibold text-ink">
                {post.comment_count} {Number(post.comment_count) === 1 ? "answer" : "answers"}
              </span>
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
